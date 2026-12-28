using CRM.Application.Features.CRM.Dtos;
using FluentValidation;

namespace CRM.Application.Features.CRM.Validators;

public class CreateCRMFollowUpValidator : AbstractValidator<CreateCRMFollowUpRequest>
{
    public CreateCRMFollowUpValidator()
    {
        RuleFor(x => x.CRMLeadId).NotEqual(Guid.Empty);
        RuleFor(x => x.ScheduledAt).NotEmpty();
        RuleFor(x => x.Notes).MaximumLength(2000);
    }
}

public class CompleteCRMFollowUpRequestValidator : AbstractValidator<CompleteCRMFollowUpRequest>
{
    public CompleteCRMFollowUpRequestValidator()
    {
        RuleFor(x => x.CompletedAt).NotEmpty();
        RuleFor(x => x.FollowUpResultId).NotEqual(Guid.Empty);
        RuleFor(x => x.Notes).MaximumLength(2000);
        When(x => x.ScheduleNext, () =>
        {
            RuleFor(x => x.NextScheduledAt).NotEmpty().WithMessage("تاریخ و ساعت پیگیری بعدی الزامی است.");
        });
    }
}

public class RescheduleCRMFollowUpRequestValidator : AbstractValidator<RescheduleCRMFollowUpRequest>
{
    public RescheduleCRMFollowUpRequestValidator()
    {
        RuleFor(x => x.ScheduledAt).NotEmpty();
    }
}

public class UpdateCRMFollowUpValidator : AbstractValidator<UpdateCRMFollowUpRequest>
{
    public UpdateCRMFollowUpValidator()
    {
        RuleFor(x => x.Id).NotEqual(Guid.Empty);
        RuleFor(x => x.CRMLeadId).NotEqual(Guid.Empty);
        RuleFor(x => x.ScheduledAt).NotEmpty();
        RuleFor(x => x.FollowUpResultId).NotEqual(Guid.Empty);
        RuleFor(x => x.Notes).MaximumLength(2000);
    }
}
