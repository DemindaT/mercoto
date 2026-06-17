using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Mercoto.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddQuoteDigitalDetails : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "DigitalQuoteJson",
                table: "Quotes",
                type: "text",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "DigitalQuoteJson",
                table: "Quotes");
        }
    }
}
