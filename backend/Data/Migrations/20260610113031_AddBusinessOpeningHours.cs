using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Mercoto.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddBusinessOpeningHours : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "OpeningHoursJson",
                table: "Businesses",
                type: "text",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "OpeningHoursJson",
                table: "Businesses");
        }
    }
}
