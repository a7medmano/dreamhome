using System.Net;
using DreamHome.Api.Infrastructure;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Hosting.Server;
using Microsoft.AspNetCore.Hosting.Server.Features;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Xunit;

namespace DreamHome.Api.Tests;

/// <summary>
/// The write limit, exercised through a real Kestrel host that wires the same
/// RateLimits.AddCallerWriteLimits, VisitorIdentity middleware and RequireRateLimiting the API wires,
/// so the partition these tests see is the partition production runs.
///
/// The first test is the one that would have caught the defect: one visitor, two addresses. With the
/// limit keyed on the address it stayed green at twenty-one writes, because each address had its own
/// allowance; keyed on the visitor it runs out at twenty.
/// </summary>
public sealed class RateLimitPartitionTests
{
    private static async Task<(WebApplication App, HttpClient Client)> StartAsync()
    {
        var config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["Visitor:Key"] = "test-key-for-the-rate-limit-partition-tests",
        }).Build();

        var builder = WebApplication.CreateBuilder();
        builder.Logging.ClearProviders();
        builder.WebHost.UseUrls("http://127.0.0.1:0");
        builder.Configuration.AddConfiguration(config);
        VisitorIdentity.Configure(config, LoggerFactory.Create(b => b.AddConsole()).CreateLogger("VisitorIdentity"));
        // The same problem-document services Program registers: the rejection path writes one, and a
        // test host without them would answer 500 for a refusal and never notice it is not a 429.
        builder.Services.AddProblemResponses();
        builder.Services.AddCallerWriteLimits();

        var app = builder.Build();
        app.UseVisitorIdentity();
        app.UseRouting();
        app.UseRateLimiter();
        app.MapPost("/write", () => Results.Ok(new { written = true }))
            .RequireRateLimiting(RateLimits.WritePolicy);
        await app.StartAsync();

        var address = app.Services.GetRequiredService<IServer>()
            .Features.Get<IServerAddressesFeature>()!.Addresses.First();
        return (app, new HttpClient { BaseAddress = new Uri(address) });
    }

    private static async Task<HttpResponseMessage> WriteAsync(HttpClient client, string address, string? cookie)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, "/write");
        request.Headers.Add("CF-Connecting-IP", address);
        if (cookie is not null) request.Headers.Add("Cookie", cookie);
        return await client.SendAsync(request);
    }

    [Fact]
    public async Task One_visitor_writing_from_two_addresses_spends_one_allowance()
    {
        var (app, client) = await StartAsync();
        await using var _ = app;
        using var clientScope = client;

        using var first = await WriteAsync(client, "203.0.113.10", null);
        var cookie = first.Headers.GetValues("Set-Cookie").Single().Split(';')[0];
        Assert.Equal(HttpStatusCode.OK, first.StatusCode);

        // Every write below carries the visitor's identity, so all of them belong to one partition.
        var allowed = 0;
        var refused = 0;
        for (var i = 0; i < 21; i++)
        {
            var address = i % 2 == 0 ? "203.0.113.10" : "198.51.100.7";
            using var response = await WriteAsync(client, address, cookie);
            if (response.StatusCode == HttpStatusCode.TooManyRequests) refused++;
            else allowed++;
        }

        Assert.Equal(20, allowed);
        Assert.Equal(1, refused);
    }

    [Fact]
    public async Task A_request_with_no_identity_is_counted_by_its_address()
    {
        var (app, client) = await StartAsync();
        await using var _ = app;
        using var clientScope = client;

        var allowed = 0;
        var refused = 0;
        for (var i = 0; i < 21; i++)
        {
            using var response = await WriteAsync(client, "203.0.113.99", null);
            if (response.StatusCode == HttpStatusCode.TooManyRequests) refused++;
            else allowed++;
        }

        Assert.Equal(20, allowed);
        Assert.Equal(1, refused);
    }
}
