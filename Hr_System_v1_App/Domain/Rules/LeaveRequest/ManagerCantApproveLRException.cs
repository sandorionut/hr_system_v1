namespace Domain.Rules.LeaveRequest;

public class ManagerCantApproveLRException(string message)
    : DomainException($"You can't {message} a leave request of an employee from another department.", 400);


