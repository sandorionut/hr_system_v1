using Domain.Rules;
using System.Net;

namespace WebApi.Middleware;

public sealed class DomainExceptionMiddleware(RequestDelegate next, ILogger<DomainExceptionMiddleware> logger, IHostEnvironment env)
{
    public async Task Invoke(HttpContext ctx)
    {
        try
        {
            await next(ctx);
        }
        catch (DomainException dex)
        {
            var hasErrors = dex.Errors.Count > 0;

            var payload = new
            {
                title = "Domain error",
                status = dex.StatusCode,
                detail = hasErrors ? null : dex.Message,
                errors = hasErrors ? dex.Errors.Select(e => new { message = e.Message, field = e.Field }) : null,
                traceId = ctx.TraceIdentifier
            };

            ctx.Response.StatusCode = dex.StatusCode;
            ctx.Response.ContentType = "application/json";
            await ctx.Response.WriteAsJsonAsync(payload);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Unhandled exception");

            ctx.Response.StatusCode = (int)HttpStatusCode.InternalServerError;
            ctx.Response.ContentType = "application/json";

            var detail = env.IsDevelopment() ? ex.ToString() : "Unexpected error.";

            await ctx.Response.WriteAsJsonAsync(new
            {
                title = "Server error",
                status = 500,
                detail,
                traceId = ctx.TraceIdentifier
            });
        }
    }
}