using CRM.Application.Features.CRM.Dtos;
using CRM.Domain.Enums;
using FluentValidation;

namespace CRM.Application.Features.CRM.Validators;

public class CreateCRMDemoMeetingValidator : AbstractValidator<CreateCRMDemoMeetingRequest>
{
    public CreateCRMDemoMeetingValidator()
    {
        RuleFor(x => x.CRMLeadId).NotEqual(Guid.Empty).WithMessage("انتخاب مشتری الزامی است.");
        RuleFor(x => x.MeetingAt).NotEmpty().WithMessage("تاریخ و ساعت جلسه الزامی است.");
        RuleFor(x => x.Status).IsInEnum().WithMessage("وضعیت جلسه نامعتبر است.");
        RuleFor(x => x.Result).MaximumLength(1000);
        RuleFor(x => x.Notes).MaximumLength(2000);
    }
}

public class UpdateCRMDemoMeetingValidator : AbstractValidator<UpdateCRMDemoMeetingRequest>
{
    public UpdateCRMDemoMeetingValidator()
    {
        RuleFor(x => x.Id).NotEqual(Guid.Empty);
        RuleFor(x => x.CRMLeadId).NotEqual(Guid.Empty).WithMessage("انتخاب مشتری الزامی است.");
        RuleFor(x => x.MeetingAt).NotEmpty().WithMessage("تاریخ و ساعت جلسه الزامی است.");
        RuleFor(x => x.Status).IsInEnum().WithMessage("وضعیت جلسه نامعتبر است.");
        RuleFor(x => x.Result).MaximumLength(1000);
        RuleFor(x => x.Notes).MaximumLength(2000);
    }
}

public class RecordCRMDemoMeetingResultRequestValidator : AbstractValidator<RecordCRMDemoMeetingResultRequest>
{
    public RecordCRMDemoMeetingResultRequestValidator()
    {
        RuleFor(x => x.Status)
            .IsInEnum()
            .Must(status => status is DemoMeetingStatus.Completed or DemoMeetingStatus.NoShow or DemoMeetingStatus.Cancelled)
            .WithMessage("وضعیت نتیجه جلسه باید برگزار شد، عدم حضور یا لغو شده باشد.");
        RuleFor(x => x.Result).MaximumLength(1000);
        RuleFor(x => x.Notes).MaximumLength(2000);
    }
}

public class RescheduleCRMDemoMeetingRequestValidator : AbstractValidator<RescheduleCRMDemoMeetingRequest>
{
    public RescheduleCRMDemoMeetingRequestValidator()
    {
        RuleFor(x => x.MeetingAt).NotEmpty().WithMessage("تاریخ و ساعت جدید جلسه الزامی است.");
    }
}

public class CancelCRMDemoMeetingRequestValidator : AbstractValidator<CancelCRMDemoMeetingRequest>
{
    public CancelCRMDemoMeetingRequestValidator()
    {
        RuleFor(x => x.Reason).MaximumLength(1000);
        RuleFor(x => x.Notes).MaximumLength(2000);
    }
}
