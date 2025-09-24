using Domain.Rules;
using Domain.Rules.ValueObjects;
using FluentAssertions;

namespace Domain.Tests.Rules.ValueObjects;

public class EmailTests
{
    [Fact]
    public void Create_Valid_Succeeds()
    {
        var e = Email.Create("user@example.com");

        e.Value.Should().Be("user@example.com");
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("bad")]
    [InlineData("user@@example.com")]
    [InlineData("user@")]
    [InlineData("@example.com")]
    public void Create_Invalid_Throws(string input)
    {
        var act = () => Email.Create(input);

        act.Should().Throw<DomainValidationException>();
    }

    [Fact]
    public void Equality_SameValue_AreEqual()
    {
        var a = Email.Create("same@example.com");
        var b = Email.Create("same@example.com");

        a.Value.Should().Be(b.Value);
    }

    [Fact]
    public void Equality_DifferentValue_AreNotEqual()
    {
        var a = Email.Create("a@example.com");
        var b = Email.Create("b@example.com");

        a.Value.Should().NotBe(b.Value);
    }
}

