namespace Domain.Rules.Attendance;

public class ClockInAlreadyOpenException() :
    DomainException("You are already clocked in.", 409);

