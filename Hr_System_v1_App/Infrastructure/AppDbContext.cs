using Domain.Entities;
using Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<Department> Departments => Set<Department>();
    public DbSet<Position> Positions => Set<Position>();
    public DbSet<Attendance> Attendances => Set<Attendance>();
    public DbSet<LeaveRequest> LeaveRequests => Set<LeaveRequest>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>().Property(u => u.IsActive).HasDefaultValue(true);
        modelBuilder.Entity<User>().HasIndex(u => u.Email).IsUnique();

        modelBuilder.Entity<User>()
            .HasOne(u => u.Role)
            .WithMany()
            .HasForeignKey(u => u.RoleId)
            .IsRequired()
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<User>()
            .HasOne(u => u.Department)
            .WithMany()
            .HasForeignKey(u => u.DepartmentId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<User>()
            .HasOne(u => u.Position)
            .WithMany()
            .HasForeignKey(u => u.PositionId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Role>().HasIndex(r => r.Name).IsUnique();

        modelBuilder.Entity<Position>().HasIndex(p => p.Name).IsUnique();
        modelBuilder.Entity<Position>()
            .HasOne(p => p.Department)
            .WithMany()
            .HasForeignKey(p => p.DepartmentId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Department>().HasIndex(d => d.Name).IsUnique();

        var roles = new[]
        {
            new Role { Id = 1, Name = "Admin"},
            new Role { Id = 2, Name = "Employee"},
            new Role { Id = 3, Name = "Manager"}
        };
        modelBuilder.Entity<Role>().HasData(roles);

        var departments = new[]
        {
            new Department { Id = 1, Name = "HR" },
            new Department { Id = 2, Name = "Engineering" },
            new Department { Id = 3, Name = "Finance" },
            new Department { Id = 4, Name = "Sales" }
        };
        modelBuilder.Entity<Department>().HasData(departments);

        var positions = new[]
        {
            new Position { Id = 1, DepartmentId = 1, Name = "HR Specialist" },
            new Position { Id = 2, DepartmentId = 1, Name = "Recruiter" },

            new Position { Id = 3, DepartmentId = 2, Name = "Software Engineer" },
            new Position { Id = 4, DepartmentId = 2, Name = "QA Engineer" },
            new Position { Id = 5, DepartmentId = 2, Name = "DevOps Engineer" },

            new Position { Id = 6, DepartmentId = 3, Name = "Accountant" },
            new Position { Id = 7, DepartmentId = 3, Name = "Financial Analyst" },

            new Position { Id = 8, DepartmentId = 4, Name = "Sales Representative" },
            new Position { Id = 9, DepartmentId = 4, Name = "Account Executive" }
        };
        modelBuilder.Entity<Position>().HasData(positions);

        modelBuilder.Entity<Attendance>()
            .HasOne(a => a.User)
            .WithMany()
            .HasForeignKey(u => u.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Attendance>()
            .Property(a => a.Day)
            .HasColumnType("date");

        modelBuilder.Entity<Attendance>()
            .Property(a => a.ClockIn)
            .HasColumnType("time(0)");

        modelBuilder.Entity<Attendance>()
            .Property(a => a.ClockOut)
            .HasColumnType("time(0)");

        modelBuilder.Entity<LeaveRequest>()
            .HasOne(l => l.User)
            .WithMany()
            .HasForeignKey(u => u.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<LeaveRequest>()
            .Property(l => l.StartDay)
            .HasColumnType("date");

        modelBuilder.Entity<LeaveRequest>()
            .Property(l => l.EndDay)
            .HasColumnType("date");

        modelBuilder.Entity<LeaveRequest>()
            .Property(l => l.DateOfRequest)
            .HasColumnType("date");

        modelBuilder.Entity<LeaveRequest>()
            .Property(l => l.Status)
            .HasConversion<int>()
            .HasDefaultValue(LeaveStatus.Pending);
    }
}

