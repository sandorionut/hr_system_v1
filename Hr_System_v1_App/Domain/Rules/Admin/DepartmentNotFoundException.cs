namespace Domain.Rules.Admin;

public class DepartmentNotFoundException() :
    DomainException("Department not found.", 400);


