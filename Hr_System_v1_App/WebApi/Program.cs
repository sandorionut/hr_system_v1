using Application.Admin;
using Application.Attendance;
using Application.Auth;
using Application.Auth.DTOs;
using Application.LeaveRequest;
using Application.Security;
using Application.User;
using Azure.Identity;
using Infrastructure;
using Infrastructure.Services;
using Infrastructure.Services.Security;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.Text;
using WebApi.Middleware;
using WebApi.Seed;

var builder = WebApplication.CreateBuilder(args);

var allowedOrigins = new[] {
    "http://localhost:3000",
};

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontEnd", p =>
            p.WithOrigins(allowedOrigins)
                .AllowAnyHeader()
                .AllowAnyMethod()
                .AllowCredentials()
        );
});

var useKeyVault = builder.Configuration.GetValue<bool>("USE_KEY_VAULT");
var keyVaultUrl = builder.Configuration["KeyVault:VaultUrl"];

if (useKeyVault && !string.IsNullOrWhiteSpace(keyVaultUrl))
{
    try
    {
        builder.Configuration.AddAzureKeyVault(new Uri(keyVaultUrl), new DefaultAzureCredential());
    }
    catch (Exception)
    {
        Console.WriteLine("Azure Vault Problem");
    }
}

builder.Services.Configure<JwtOptions>(builder.Configuration.GetSection("Jwt"));

builder.Services.AddSingleton<SecurityKey>(sp =>
{
    var opt = sp.GetRequiredService<IOptions<JwtOptions>>().Value;
    if (string.IsNullOrWhiteSpace(opt.Key))
        throw new InvalidOperationException("Jwt:Key missing (ensure Key Vault secret 'Jwt--Key').");

    var keyBytes = Encoding.UTF8.GetBytes(opt.Key);
    if (keyBytes.Length < 32)
        throw new InvalidOperationException("Jwt:Key must be at least 32 bytes.");

    return new SymmetricSecurityKey(keyBytes);
});

builder.Services.AddSingleton(sp =>
{
    var key = sp.GetRequiredService<SecurityKey>();
    return new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
});

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(opt =>
    {
        var cfg = builder.Configuration.GetSection("Jwt");
        var issuer = cfg["Issuer"];
        var audience = cfg["Audience"];
        var key = builder.Services.BuildServiceProvider().GetRequiredService<SecurityKey>();

        opt.TokenValidationParameters = new TokenValidationParameters()
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidIssuer = issuer,
            ValidAudience = audience,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = key,
            ClockSkew = TimeSpan.Zero
        };

        opt.Events = new JwtBearerEvents
        {
            OnChallenge = context =>
            {
                context.HandleResponse();

                context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                context.Response.ContentType = "application/json";
                return context.Response.WriteAsync(
                    "You must be signed in to call this endpoint.");
            },
            OnForbidden = context =>
            {
                context.Response.StatusCode = StatusCodes.Status403Forbidden;
                context.Response.ContentType = "application/json";
                return context.Response.WriteAsync(
                    "You are not allowed to access this resource.");
            }
        };
    });

builder.Services.AddAuthorization();
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Hr_System",
        Version = "v1"
    });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme()
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        Description =
            "JWT Authorization header using the Bearer scheme. \r\n\r\n Enter token in the text input below.\r\n\r\nExample: \"eSagSFGg\"",
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

builder.Services.AddScoped<IAdminRepository, AdminService>();
builder.Services.AddScoped<IAuthRepository, AuthService>();
builder.Services.AddScoped<ITokenRepository, TokenService>();
builder.Services.AddScoped<IUserRepository, UserService>();
builder.Services.AddScoped<IAttendanceRepository, AttendanceService>();
builder.Services.AddScoped<ILeaveRequestRepository, LeaveRequestService>();

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
                       ?? builder.Configuration["ConnectionStrings:DefaultConnection"];

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(connectionString));

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

//app.UseHttpsRedirection();

app.UseMiddleware<DomainExceptionMiddleware>();

app.UseCors("FrontEnd");

app.UseAuthentication();

app.UseAuthorization();

app.MapControllers();

// health for compose
app.MapGet("/healthz", () => Results.Ok("ok"));

// auto-migrate (safe if no pending migrations)
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.Migrate();
    await DemoSeed.RunAsync(scope.ServiceProvider);
}

app.Run();
