using ClosedXML.Excel;

namespace CRM.Api.Services;

public static class ExcelHelper
{
    public static byte[] ExportToExcel<T>(
        string sheetName,
        IEnumerable<T> data,
        params (string Header, Func<T, object?> Value)[] columns)
    {
        if (columns.Length == 0)
        {
            throw new ArgumentException("At least one column is required.", nameof(columns));
        }

        using var workbook = new XLWorkbook();
        var worksheet = workbook.Worksheets.Add(sheetName.Length > 31 ? sheetName[..31] : sheetName);

        // Header row
        for (var i = 0; i < columns.Length; i++)
        {
            var cell = worksheet.Cell(1, i + 1);
            cell.Value = columns[i].Header;
            cell.Style.Font.Bold = true;
            cell.Style.Fill.BackgroundColor = XLColor.FromHtml("#eef2ff");
            cell.Style.Border.OutsideBorder = XLBorderStyleValues.Thin;
        }

        // Data rows
        var rowIndex = 2;
        foreach (var item in data)
        {
            for (var i = 0; i < columns.Length; i++)
            {
                var cell = worksheet.Cell(rowIndex, i + 1);
                var value = columns[i].Value(item);
                cell.Style.Border.OutsideBorder = XLBorderStyleValues.Thin;

                cell.Value = value switch
                {
                    null => string.Empty,
                    DateTime dt => dt,
                    double dVal => dVal,
                    int intVal => intVal,
                    long lngVal => lngVal,
                    decimal decVal => decVal,
                    bool boolVal => boolVal,
                    _ => value?.ToString() ?? string.Empty
                };

                if (value is DateTime dateTimeCell)
                {
                    cell.Style.DateFormat.Format = "yyyy/MM/dd HH:mm";
                }
            }

            rowIndex++;
        }

        worksheet.Columns().AdjustToContents();
        worksheet.SheetView.FreezeRows(1);

        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        return stream.ToArray();
    }
}
