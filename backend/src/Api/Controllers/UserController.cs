using CRM.Application.Features.Users.Dtos;
using CRM.Application.Interfaces;
using CRM.Domain.Entities;
using CRM.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Controllers;

[ApiController]
[Route("api/users")]
[Authorize(Roles = "Admin,Manager")]
public class UserController : ControllerBase
{
    private readonly IAppDbContext _db;

    public UserController(IAppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var items = await _db.Users
            .Select(u => new
            {
                u.Id,
                u.Username,
                u.Email,
                u.Role,
                u.DepartmentId,
                u.IsActive
            })
            .OrderBy(u => u.Username)
            .ToListAsync();
        return Ok(items);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var item = await _db.Users
            .Where(u => u.Id == id)
            .Select(u => new
            {
                u.Id,
                u.Username,
                u.Email,
                u.Role,
                u.DepartmentId,
                u.IsActive
            })
            .FirstOrDefaultAsync();
        if (item == null) return NotFound();
        return Ok(item);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create(CreateUserRequest request, CancellationToken ct)
    {
        var username = request.Username?.Trim() ?? string.Empty;
        var email = request.Email?.Trim() ?? string.Empty;

        if (string.IsNullOrWhiteSpace(username))
            return BadRequest(new { message = "نام کاربری الزامی است." });
        if (username.Length > 100)
            return BadRequest(new { message = "نام کاربری نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد." });
        if (string.IsNullOrWhiteSpace(email) || !IsValidEmail(email))
            return BadRequest(new { message = "ایمیل معتبر الزامی است." });
        if (string.IsNullOrWhiteSpace(request.Password))
            return BadRequest(new { message = "رمز عبور الزامی است." });
        if (!TryParseRole(request.Role, out var role))
            return BadRequest(new { message = "نقش کاربر نامعتبر است." });

        var departmentId = NormalizeId(request.DepartmentId);
        if (departmentId.HasValue &&
            !await _db.Departments.AnyAsync(d => d.Id == departmentId.Value, ct))
            return BadRequest(new { message = "واحد سازمانی یافت نشد." });

        var usernameLower = username.ToLowerInvariant();
        var emailLower = email.ToLowerInvariant();

        if (await _db.Users.IgnoreQueryFilters()
            .AnyAsync(u => u.Username.ToLower() == usernameLower, ct))
            return Conflict(new { message = "نام کاربری قبلاً استفاده شده است." });

        if (await _db.Users.IgnoreQueryFilters()
            .AnyAsync(u => u.Email.ToLower() == emailLower, ct))
            return Conflict(new { message = "ایمیل قبلاً استفاده شده است." });

        var user = new User
        {
            Username = username,
            Email = email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            Role = role,
            DepartmentId = departmentId,
            IsActive = request.IsActive
        };

        _db.Users.Add(user);
        try
        {
            await _db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            return Conflict(new { message = "ثبت کاربر با خطا مواجه شد؛ نام کاربری یا ایمیل تکراری است." });
        }

        return CreatedAtAction(nameof(GetById), new { id = user.Id }, new
        {
            user.Id,
            user.Username,
            user.Email,
            Role = user.Role.ToString(),
            user.DepartmentId,
            user.IsActive
        });
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(Guid id, UpdateUserRequest request, CancellationToken ct)
    {
        if (id == Guid.Empty || id != request.Id)
            return BadRequest(new { message = "شناسه نامعتبر است." });

        var user = await _db.Users
            .FirstOrDefaultAsync(u => u.Id == id, ct);
        if (user == null) return NotFound();

        var username = request.Username?.Trim() ?? string.Empty;
        var email = request.Email?.Trim() ?? string.Empty;

        if (string.IsNullOrWhiteSpace(username))
            return BadRequest(new { message = "نام کاربری الزامی است." });
        if (username.Length > 100)
            return BadRequest(new { message = "نام کاربری نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد." });
        if (string.IsNullOrWhiteSpace(email) || !IsValidEmail(email))
            return BadRequest(new { message = "ایمیل معتبر الزامی است." });
        if (!TryParseRole(request.Role, out var role))
            return BadRequest(new { message = "نقش کاربر نامعتبر است." });

        var departmentId = NormalizeId(request.DepartmentId);
        if (departmentId.HasValue &&
            !await _db.Departments.AnyAsync(d => d.Id == departmentId.Value, ct))
            return BadRequest(new { message = "واحد سازمانی یافت نشد." });

        var usernameLower = username.ToLowerInvariant();
        var emailLower = email.ToLowerInvariant();

        if (await _db.Users.IgnoreQueryFilters()
            .AnyAsync(u => u.Id != id && u.Username.ToLower() == usernameLower, ct))
            return Conflict(new { message = "نام کاربری قبلاً استفاده شده است." });

        if (await _db.Users.IgnoreQueryFilters()
            .AnyAsync(u => u.Id != id && u.Email.ToLower() == emailLower, ct))
            return Conflict(new { message = "ایمیل قبلاً استفاده شده است." });

        user.Username = username;
        user.Email = email;
        user.Role = role;
        user.DepartmentId = departmentId;
        user.IsActive = request.IsActive;

        if (!string.IsNullOrWhiteSpace(request.Password))
        {
            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);
        }

        try
        {
            await _db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            return Conflict(new { message = "به‌روزرسانی کاربر با خطا مواجه شد؛ نام کاربری یا ایمیل تکراری است." });
        }

        return Ok(new
        {
            user.Id,
            user.Username,
            user.Email,
            Role = user.Role.ToString(),
            user.DepartmentId,
            user.IsActive
        });
    }

    private static Guid? NormalizeId(Guid? id) =>
        id.HasValue && id.Value != Guid.Empty ? id : null;

    private static bool TryParseRole(string? role, out UserRole parsed)
    {
        parsed = default;
        if (string.IsNullOrWhiteSpace(role)) return false;
        return Enum.TryParse(role.Trim(), true, out parsed) &&
               Enum.IsDefined(typeof(UserRole), parsed);
    }

    private static bool IsValidEmail(string email) =>
        System.Text.RegularExpressions.Regex.IsMatch(email, @"^[^@\s]+@[^@\s]+\.[^@\s]+$");
}
