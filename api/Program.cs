using System.Threading.RateLimiting;
using DreamHome.Api.Data;
using DreamHome.Api.Endpoints;
using DreamHome.Api.Infrastructure;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Render injects postgres://… ; Npgsql wants a key=value string.
var raw = builder.Configuration.GetConnectionString("Default")
          ?? Environment.GetEnvironmentVariable("DATABASE_URL")
          ?? throw new InvalidOperationException("Set DATABASE_URL or ConnectionStrings:Default");
var connectionString = ToNpgsql(raw);

builder.Services.AddDbContext<AppDbContext>(o => o.UseNpgsql(connectionString));
// The health check asks the database directly, so it can tell "awake" from "broken".
builder.Services.AddSingleton<IStorageProbe>(_ => new NpgsqlStorageProbe(connectionString));
// Only the deployed front ends may call this API from a browser. CORS_ORIGINS replaces the list.
var corsOrigins = (Environment.GetEnvironmentVariable("CORS_ORIGINS")
                   ?? builder.Configuration["Cors:Origins"]
                   ?? "https://dreamhome-ng.vercel.app,https://dreamhome-ahmed.vercel.app,http://localhost:4200")
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .WithOrigins(corsOrigins)
    .AllowAnyHeader()
    .AllowAnyMethod()));
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(o => o.SwaggerDoc("v1", new()
{
    Title = "DreamHome API",
    Version = "v1",
    Description = "Listings, search, filters and saved listings for the DreamHome Angular front end.",
}));

// Problem documents for every failure, including the ones no endpoint writes by hand.
builder.Services.AddProblemResponses();

// The server issues and signs the visitor identity; nothing the browser invents is trusted.
VisitorIdentity.Configure(builder.Configuration, LoggerFactory.Create(b => b.AddConsole()).CreateLogger("VisitorIdentity"));

// A write here is a person saving a listing or unsaving it: a handful a minute at most. Past twenty
// it is a script. The partition is the signed visitor id, which the caller cannot forge, with the
// caller's address as the fallback for a request that arrives without a cookie.
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.OnRejected = async (context, cancellationToken) =>
    {
        // A refusal that says when to come back is the difference between a retry and a bug report.
        if (context.Lease.TryGetMetadata(MetadataName.RetryAfter, out var retryAfter))
            context.HttpContext.Response.Headers.RetryAfter =
                ((int)Math.Ceiling(retryAfter.TotalSeconds)).ToString(System.Globalization.CultureInfo.InvariantCulture);
        await ErrorHandling.WriteProblem(context.HttpContext, StatusCodes.Status429TooManyRequests,
            "Too many writes", "Too many saves from this visitor. Wait a moment and try again.");
    };
    options.AddPolicy("writes", context => RateLimitPartition.GetFixedWindowLimiter(
        CallerAddress.Of(context), _ => new FixedWindowRateLimiterOptions
        {
            PermitLimit = 20,
            Window = TimeSpan.FromMinutes(1),
            QueueLimit = 0
        }));
});

var app = builder.Build();

// First in the pipeline: HEAD behaves like GET, control characters are refused, every failure
// leaves as a problem document. UseRouting is explicit so those run before route matching.
// First: every request gets an id, and every answer says what it was.
app.UseRequestId();
app.UseVisitorIdentity();
app.UseProblemResponses();
app.UseRouting();

// Response headers every browser should see on every answer. The API returns JSON, so the
// content policy can be strict; Swagger UI only runs in development and is not affected.
app.Use(async (context, next) =>
{
    var headers = context.Response.Headers;
    headers["X-Content-Type-Options"] = "nosniff";
    headers["Referrer-Policy"] = "no-referrer";
    headers["X-Frame-Options"] = "DENY";
    headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains";
    if (!app.Environment.IsDevelopment())
        headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
    await next();
});

app.UseCors();
app.UseRateLimiter();
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(o => o.SwaggerEndpoint("/swagger/v1/swagger.json", "DreamHome API v1"));
}

await Db.EnsureAsync(app.Services, app.Logger);

app.MapListingEndpoints();
app.MapFavouriteEndpoints();
app.MapMetaEndpoints();
app.MapHealth(AppDbContext.Schema);

// Unknown routes answer with a problem document, but a *known* route with the wrong method
// must keep answering 405 with Allow: a catch-all endpoint shadows the method check, so the
// 404 is written by middleware after routing instead of by a fallback endpoint.
app.Use(async (ctx, next) =>
{
    await next();
    if (ctx.Response.StatusCode == StatusCodes.Status404NotFound && !ctx.Response.HasStarted && ctx.GetEndpoint() is null)
    {
        // Written directly: WriteAsJsonAsync overwrites the content type with application/json,
        // and a problem document has to say application/problem+json.
        ctx.Response.ContentType = "application/problem+json";
        await ctx.Response.WriteAsync(System.Text.Json.JsonSerializer.Serialize(new
        {
            type = "https://tools.ietf.org/html/rfc9110#section-15.5.5",
            title = "Not found",
            status = StatusCodes.Status404NotFound,
            detail = $"No endpoint matches {ctx.Request.Method} {ctx.Request.Path}.",
            instance = ctx.Request.Path.Value,
            traceId = ctx.TraceIdentifier
        }));
    }
});
if (app.Environment.IsDevelopment())
    app.MapGet("/", () => Results.Redirect("/swagger")).ExcludeFromDescription();

app.Run();

static string ToNpgsql(string s)
{
    if (!s.StartsWith("postgres://") && !s.StartsWith("postgresql://")) return s;
    var u = new Uri(s);
    var user = Uri.UnescapeDataString(u.UserInfo.Split(':')[0]);
    var pass = Uri.UnescapeDataString(u.UserInfo.Split(':').ElementAtOrDefault(1) ?? "");
    var db = u.AbsolutePath.TrimStart('/');
    return $"Host={u.Host};Port={(u.Port > 0 ? u.Port : 5432)};Database={db};Username={user};Password={pass};" +
           $"SSL Mode=Require;Trust Server Certificate=true;Search Path={AppDbContext.Schema},public";
}
