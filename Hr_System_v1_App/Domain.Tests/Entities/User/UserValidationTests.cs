using FluentAssertions;
using System.ComponentModel.DataAnnotations;

namespace Domain.Tests.Entities.User;

public class UserValidationTests
{
    private static (bool IsValid, List<ValidationResult> Results) Validate(Domain.Entities.User u)
    {
        var ctx = new ValidationContext(u);
        var results = new List<ValidationResult>();
        var ok = Validator.TryValidateObject(u, ctx, results, validateAllProperties: true);
        return (ok, results);
    }

    [Fact]
    public void Valid_User_Passes()
    {
        var u = new Domain.Entities.User { Email = "user@example.com", Password = "Abc123!@#" };

        var v = Validate(u);

        v.IsValid.Should().BeTrue();
        v.Results.Should().BeEmpty();
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public void Email_Required_Fails(string? email)
    {
        var u = new Domain.Entities.User { Email = email!, Password = "Abc123!@#" };

        var v = Validate(u);

        v.IsValid.Should().BeFalse();
        v.Results.Should().Contain(r => r.MemberNames.Contains(nameof(Domain.Entities.User.Email)));
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public void Password_Required_Fails(string? password)
    {
        var u = new Domain.Entities.User { Email = "user@example.com", Password = password! };

        var v = Validate(u);

        v.IsValid.Should().BeFalse();
        v.Results.Should().Contain(r => r.MemberNames.Contains(nameof(Domain.Entities.User.Password)));
    }
}

