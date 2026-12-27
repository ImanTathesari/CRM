using CRM.Domain.Entities;
using CRM.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace CRM.Infrastructure.Data.Seeding;

public static class DatabaseSeeder
{
    public static async Task SeedAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        await SeedRolesAsync(db);
        await SeedDepartmentsAsync(db);
        await SeedPermissionsAsync(db);
        await SeedAdminUserAsync(db);
        await SeedProvincesAsync(db);
        await SeedBaseDataAsync(db);
    }

    private static async Task SeedRolesAsync(AppDbContext db)
    {
        var defaults = new[]
        {
            new Role { Name = "مدیر کل", Description = "Full system access" },
            new Role { Name = "مدیر فروش", Description = "Sales manager access" },
            new Role { Name = "کارشناس فروش", Description = "Sales expert access" }
        };

        var existingNames = await db.Roles.IgnoreQueryFilters()
            .Select(r => r.Name)
            .ToListAsync();

        var toAdd = defaults.Where(r => !existingNames.Contains(r.Name)).ToList();
        if (toAdd.Count > 0)
        {
            db.Roles.AddRange(toAdd);
            await db.SaveChangesAsync();
        }
    }

    private static async Task SeedAdminUserAsync(AppDbContext db)
    {
        var exists = await db.Users.IgnoreQueryFilters()
            .AnyAsync(u => u.Username == "admin" || u.Email == "admin@crm.local");
        if (exists) return;

        var admin = new User
        {
            Username = "admin",
            Email = "admin@crm.local",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin123!"),
            Role = UserRole.Admin,
            IsActive = true,
            DepartmentId = null
        };

        db.Users.Add(admin);
        await db.SaveChangesAsync();
    }

    private static async Task SeedDepartmentsAsync(AppDbContext db)
    {
        var defaults = new[]
        {
            new Department { Name = "مدیریت", Description = "Executive department" },
            new Department { Name = "فروش", Description = "Sales department" },
            new Department { Name = "پشتیبانی", Description = "Support department" }
        };

        var existingNames = await db.Departments.IgnoreQueryFilters()
            .Select(d => d.Name)
            .ToListAsync();

        var toAdd = defaults.Where(d => !existingNames.Contains(d.Name)).ToList();
        if (toAdd.Count > 0)
        {
            db.Departments.AddRange(toAdd);
            await db.SaveChangesAsync();
        }
    }

    private static async Task SeedPermissionsAsync(AppDbContext db)
    {
        var defaults = new[]
        {
            new Permission { Name = "مشاهده داشبورد", Code = "Dashboard.View", Description = "View dashboard" },
            new Permission { Name = "مدیریت کاربران", Code = "Users.Manage", Description = "Manage users" },
            new Permission { Name = "مدیریت سازمان‌ها", Code = "Organizations.Manage", Description = "Manage organizations" },
            new Permission { Name = "مدیریت سرنخ‌ها", Code = "Leads.Manage", Description = "Manage CRM leads" },
            new Permission { Name = "تنظیمات پایه", Code = "Settings.BaseData", Description = "Manage base data" }
        };

        var existingCodes = await db.Permissions.IgnoreQueryFilters()
            .Select(p => p.Code)
            .ToListAsync();

        var toAdd = defaults.Where(p => !existingCodes.Contains(p.Code)).ToList();
        if (toAdd.Count > 0)
        {
            db.Permissions.AddRange(toAdd);
            await db.SaveChangesAsync();
        }
    }

    private static async Task SeedProvincesAsync(AppDbContext db)
    {
        var provinces = new[]
        {
            new Province { Name = "آذربایجان شرقی", Code = "01" },
            new Province { Name = "آذربایجان غربی", Code = "02" },
            new Province { Name = "اردبیل", Code = "03" },
            new Province { Name = "اصفهان", Code = "04" },
            new Province { Name = "البرز", Code = "05" },
            new Province { Name = "ایلام", Code = "06" },
            new Province { Name = "بوشهر", Code = "07" },
            new Province { Name = "تهران", Code = "08" },
            new Province { Name = "چهارمحال و بختیاری", Code = "09" },
            new Province { Name = "خراسان جنوبی", Code = "10" },
            new Province { Name = "خراسان رضوی", Code = "11" },
            new Province { Name = "خراسان شمالی", Code = "12" },
            new Province { Name = "خوزستان", Code = "13" },
            new Province { Name = "زنجان", Code = "14" },
            new Province { Name = "سمنان", Code = "15" },
            new Province { Name = "سیستان و بلوچستان", Code = "16" },
            new Province { Name = "فارس", Code = "17" },
            new Province { Name = "قزوین", Code = "18" },
            new Province { Name = "قم", Code = "19" },
            new Province { Name = "کردستان", Code = "20" },
            new Province { Name = "کرمان", Code = "21" },
            new Province { Name = "کرمانشاه", Code = "22" },
            new Province { Name = "کهگیلویه و بویراحمد", Code = "23" },
            new Province { Name = "گلستان", Code = "24" },
            new Province { Name = "گیلان", Code = "25" },
            new Province { Name = "لرستان", Code = "26" },
            new Province { Name = "مازندران", Code = "27" },
            new Province { Name = "مرکزی", Code = "28" },
            new Province { Name = "هرمزگان", Code = "29" },
            new Province { Name = "همدان", Code = "30" },
            new Province { Name = "یزد", Code = "31" }
        };

        var existingNames = await db.Provinces.IgnoreQueryFilters()
            .Select(p => p.Name)
            .ToListAsync();
        var existingCodes = await db.Provinces.IgnoreQueryFilters()
            .Select(p => p.Code)
            .ToListAsync();

        var toAdd = provinces
            .Where(p => !existingNames.Contains(p.Name) && !existingCodes.Contains(p.Code))
            .ToList();

        if (toAdd.Count > 0)
        {
            db.Provinces.AddRange(toAdd);
            await db.SaveChangesAsync();
        }
    }

    private static async Task SeedBaseDataAsync(AppDbContext db)
    {
        var changed = false;

        // OrganizationType
        var existingOrgTypes = await db.OrganizationTypes.IgnoreQueryFilters()
            .Select(o => o.Name).ToListAsync();
        if (!existingOrgTypes.Contains("مؤسسه حقوقی"))
        {
            db.OrganizationTypes.Add(new OrganizationType
            {
                Name = "مؤسسه حقوقی",
                Description = "Legal entity organization"
            });
            changed = true;
        }

        // LeadSource
        var defaultSources = new[]
        {
            new LeadSource { Name = "تماس مستقیم", Description = "Direct call" },
            new LeadSource { Name = "وب‌سایت", Description = "Website" },
            new LeadSource { Name = "معرفی", Description = "Referral" },
            new LeadSource { Name = "شبکه‌های اجتماعی", Description = "Social media" },
            new LeadSource { Name = "رویداد", Description = "Event" }
        };
        var existingSources = await db.LeadSources.IgnoreQueryFilters()
            .Select(l => l.Name).ToListAsync();
        var sourcesToAdd = defaultSources.Where(s => !existingSources.Contains(s.Name)).ToList();
        if (sourcesToAdd.Count > 0)
        {
            db.LeadSources.AddRange(sourcesToAdd);
            changed = true;
        }

        // FollowUpResult
        var defaultResults = new[]
        {
            new FollowUpResult { Name = "پاسخ داده شد", Description = "Answered" },
            new FollowUpResult { Name = "پاسخ داده نشد", Description = "Not answered" },
            new FollowUpResult { Name = "درخواست تماس مجدد", Description = "Callback requested" },
            new FollowUpResult { Name = "علاقه‌مند", Description = "Interested" },
            new FollowUpResult { Name = "عدم تمایل", Description = "Not interested" },
            new FollowUpResult { Name = "درخواست جلسه دمو", Description = "Demo session requested" }
        };
        var existingResults = await db.FollowUpResults.IgnoreQueryFilters()
            .Select(f => f.Name).ToListAsync();
        var resultsToAdd = defaultResults.Where(r => !existingResults.Contains(r.Name)).ToList();
        if (resultsToAdd.Count > 0)
        {
            db.FollowUpResults.AddRange(resultsToAdd);
            changed = true;
        }

        // LossReason (also fix legacy typo "بodont نیاز فعلی" if present)
        var existingLossReasons = await db.LossReasons.IgnoreQueryFilters().ToListAsync();
        var typoReason = existingLossReasons.FirstOrDefault(r => r.Name == "بodont نیاز فعلی");
        if (typoReason != null && !existingLossReasons.Any(r => r.Name == "نبود نیاز فعلی"))
        {
            typoReason.Name = "نبود نیاز فعلی";
            changed = true;
        }
        var defaultReasons = new[]
        {
            new LossReason { Name = "قیمت", Description = "Price" },
            new LossReason { Name = "انتخاب رقیب", Description = "Competitor selected" },
            new LossReason { Name = "نبود نیاز فعلی", Description = "No current need" },
            new LossReason { Name = "عدم پاسخگویی", Description = "No response" },
            new LossReason { Name = "کمبود امکانات", Description = "Lack of capabilities" }
        };
        var reasonNames = existingLossReasons.Select(r => r.Name).ToHashSet();
        var reasonsToAdd = defaultReasons.Where(r => !reasonNames.Contains(r.Name)).ToList();
        if (reasonsToAdd.Count > 0)
        {
            db.LossReasons.AddRange(reasonsToAdd);
            changed = true;
        }

        // CRMStatus
        var existingStatuses = await db.CRMStatuses.IgnoreQueryFilters().ToListAsync();
        var defaultStatuses = new[]
        {
            new CRMStatus { Name = "ثبت‌شده", Color = "#e2e8f0", SortOrder = 1, IsClosed = false, Description = "Lead registered" },
            new CRMStatus { Name = "در حال پیگیری", Color = "#bfdbfe", SortOrder = 2, IsClosed = false, Description = "In follow-up" },
            new CRMStatus { Name = "جلسه دمو", Color = "#dbeafe", SortOrder = 3, IsClosed = false, Description = "Demo session" },
            new CRMStatus { Name = "موفق", Color = "#dcfce7", SortOrder = 4, IsClosed = true, Description = "Success" },
            new CRMStatus { Name = "ناموفق", Color = "#fee2e2", SortOrder = 5, IsClosed = true, Description = "Failure" }
        };

        foreach (var status in defaultStatuses)
        {
            var existing = existingStatuses.FirstOrDefault(s => s.Name == status.Name);
            if (existing == null)
            {
                db.CRMStatuses.Add(status);
                changed = true;
            }
            else if (existing.IsClosed != status.IsClosed)
            {
                existing.IsClosed = status.IsClosed;
                changed = true;
            }
        }

        if (changed)
        {
            await db.SaveChangesAsync();
        }
    }
}
