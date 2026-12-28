using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CRM.Data.Migrations
{
    /// <inheritdoc />
    public partial class Phase5Changes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "CreatedByUserId",
                table: "CRMLeads",
                type: "TEXT",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_CRMLeads_CreatedByUserId",
                table: "CRMLeads",
                column: "CreatedByUserId");

            migrationBuilder.AddForeignKey(
                name: "FK_CRMLeads_Users_CreatedByUserId",
                table: "CRMLeads",
                column: "CreatedByUserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CRMLeads_Users_CreatedByUserId",
                table: "CRMLeads");

            migrationBuilder.DropIndex(
                name: "IX_CRMLeads_CreatedByUserId",
                table: "CRMLeads");

            migrationBuilder.DropColumn(
                name: "CreatedByUserId",
                table: "CRMLeads");
        }
    }
}
