namespace CRM.Application.Features.Users.Dtos;

public class CreateUserRequest : BaseCreateRequest
{
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string Role { get; set; } = "User";
    public Guid? DepartmentId { get; set; }
    public bool IsActive { get; set; } = true;
}

public class UpdateUserRequest : BaseUpdateRequest
{
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Password { get; set; }
    public string Role { get; set; } = "User";
    public Guid? DepartmentId { get; set; }
    public bool IsActive { get; set; } = true;
}
