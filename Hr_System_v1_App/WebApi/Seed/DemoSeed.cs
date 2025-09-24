using Infrastructure;
using Microsoft.EntityFrameworkCore;
using Domain.Entities;
using Infrastructure.Services.Security;

namespace WebApi.Seed
{
    public class DemoSeed
    {
        public static async Task RunAsync(IServiceProvider sp)
        {
            var db = sp.GetRequiredService<AppDbContext>();
            if (await db.Users.AnyAsync()) return;

            var email = Environment.GetEnvironmentVariable("DEMO_ADMIN_EMAIL") ?? "admin@demo.com";
            var pass = Environment.GetEnvironmentVariable("DEMO_ADMIN_PASSWORD") ?? "Admin123";

            var hash = PasswordEncrypting.HashPassword(pass);

            var user = new User
            {
                Email = email,
                Password = hash,
                IsActive = true,
                RoleId = 1,
            };

            db.Users.Add(user);
            await db.SaveChangesAsync();
        }
    }
}
