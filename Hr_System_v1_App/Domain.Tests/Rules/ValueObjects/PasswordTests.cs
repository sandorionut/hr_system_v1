using Domain.Rules;
using Domain.Rules.ValueObjects;
using FluentAssertions;

namespace Domain.Tests.Rules.ValueObjects;

public class PasswordTests
{
    [Fact]
    public void Create_Valid_Succeeds()
    {
        var p = Password.Create("Aaa111");
        p.Value.Should().Be("Aaa111");
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("a")]
    [InlineData("aaa")]
    [InlineData("Aaa")]
    [InlineData("Aaa1")]
    [InlineData("aa1")]
    public void Create_Invalid_Throws(string input)
    {
        var act = () => Password.Create(input);
        act.Should().Throw<DomainValidationException>();
    }

    [Fact]
    public void Equality_Same_Value_Are_Equal()
    {
        var p1 = Password.Create("Aaa111");
        var p2 = Password.Create("Aaa111");

        p1.Value.Should().Be(p2.Value);
    }

    [Fact]
    public void Equality_Different_Value_Are_Not_Equal()
    {
        var p1 = Password.Create("Aaa111");
        var p2 = Password.Create("Aaa1111");

        p1.Value.Should().NotBe(p2.Value);
    }
}
