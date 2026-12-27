using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CRM.Data.Migrations
{
    /// <inheritdoc />
    public partial class SyncMissingColumns : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "IsClosed",
                table: "CRMStatuses",
                type: "INTEGER",
                nullable: false,
                defaultValue: false);

            migrationBuilder.CreateIndex(
                name: "IX_CRMLeads_CreatedAt",
                table: "CRMLeads",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_CRMLeads_Temperature",
                table: "CRMLeads",
                column: "Temperature");

            migrationBuilder.CreateIndex(
                name: "IX_CRMFollowUps_CRMLeadId_SequenceNumber",
                table: "CRMFollowUps",
                columns: new[] { "CRMLeadId", "SequenceNumber" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_CRMLeads_CreatedAt",
                table: "CRMLeads");

            migrationBuilder.DropIndex(
                name: "IX_CRMLeads_Temperature",
                table: "CRMLeads");

            migrationBuilder.DropIndex(
                name: "IX_CRMFollowUps_CRMLeadId_SequenceNumber",
                table: "CRMFollowUps");

            migrationBuilder.DropColumn(
                name: "IsClosed",
                table: "CRMStatuses");
        }
    }
}
