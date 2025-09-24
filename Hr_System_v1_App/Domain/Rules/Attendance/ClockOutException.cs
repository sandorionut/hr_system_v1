namespace Domain.Rules.Attendance;

public class ClockOutException() :
    DomainException("You have to clock in before clocking out.", 409);

