namespace Domain.Rules.LeaveRequest;

public class LeaveRequestNotFoundException() :
    DomainException("Leave request not found.", 404);

