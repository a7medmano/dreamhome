using System.Threading.RateLimiting;

namespace DreamHome.Api.Infrastructure;

/// <summary>
/// The write limit, and who it counts.
///
/// The partition was the caller's address. An address is not a visitor: the same person on two
/// networks got two allowances, and one script with a pool of addresses got one allowance per
/// address. It is now the identity the server issued and signed in a cookie, which the caller cannot
/// forge; a request that arrives without that cookie is still counted by its address, so a first
/// visit is limited before the visitor has an identity to carry.
/// </summary>
public static class RateLimits
{
    public const string WritePolicy = "writes";

    public static IServiceCollection AddCallerWriteLimits(this IServiceCollection services)
    {
        services.AddRateLimiter(options =>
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
            options.AddPolicy(WritePolicy, context => RateLimitPartition.GetFixedWindowLimiter(
                PartitionKey(context), _ => new FixedWindowRateLimiterOptions
                {
                    PermitLimit = 20,
                    Window = TimeSpan.FromMinutes(1),
                    QueueLimit = 0
                }));
        });
        return services;
    }

    /// <summary>
    /// What the limit counts. The visitor the server has already issued an identity to, otherwise the
    /// address, so a request that carries no cookie is never given a fresh bucket per call.
    /// </summary>
    public static string PartitionKey(HttpContext context) =>
        context.VerifiedVisitorId() is { } visitor ? "visitor:" + visitor : "address:" + CallerAddress.Of(context);
}
