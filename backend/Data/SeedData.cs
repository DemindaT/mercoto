using Microsoft.EntityFrameworkCore;
using Mercoto.Api.Models;

namespace Mercoto.Api.Data;

public static class SeedData
{
    public static IReadOnlyList<BusinessSummaryDto> RecommendedBusinesses { get; } =
    [
        new("1", "Apex Auto Care", 4.9, 210, "Colombo 07",
            "https://lh3.googleusercontent.com/aida-public/AB6AXuBGPTx1bU3JmLcDRX4ZbasFX6D3GaJvdGrxQOZstkWQQwpGy4WQMKCUhYnVymCUJnJBCXlaPArOsRVlizl7PrAZTjKF6EbV3B--43GMHD9ed-82iHLMES_LN8m573c3q3RK7VfEZuz4hVnPPbldZmHV3hAzLbf37Za8LukjYmG-R4axWLHc_a0w4qVmqmwH05ogdRUCMumZ4-A8Sv73SOrk4PGgN0ZPCL-ZOnpUoplt-StYq9jmtwhpJPptKPmdKvMarOyHJlVTKwyj"),
        new("2", "Gampaha Auto Spa & Detailing", 4.8, 85, "Gampaha",
            "https://lh3.googleusercontent.com/aida-public/AB6AXuD5eJqJP7PGkevXijTOXH-xQa5jJtOvMTpeBk4dNsd6oYCDyfnux4yXsQDUu3vZdGcn3UaSdZ7JjkDVoST__w0IvrA15_e3YZomMVjHSnD3p6cZXcmdcFndu1sZreMY-lFP3pNUIPCdCh-41-R8XJlcpo7GgA2T2mRUGZ6qKg0yaEgUAGpDsam7vR9kGlqnvjSe3igLbdn8GNR0gBlTmeIBVzoTHWYxVeejnjrB_qqd9RBxmV3Z6iy1kslZyYYmXjcGrxLOnKWTWJzZ"),
        new("3", "Redline Tuning & Performance", 5.0, 140, "Negombo",
            "https://lh3.googleusercontent.com/aida-public/AB6AXuB63Dy7pZjjX7CjfLSdjv1GPVCz1m5W4bjygZwFJOMlID1rSa8x9-1ZSD7O2Svhvh0a8URoOBA6YrmF-E6gAyQCkJDwitDSKOykpqeJ934CgdcFn_CAVL9K9df8nlJsfMhYaaffnUd-jPS6sN05N15TKghjV1dvb-qIIQJyEXDBkpqY3_N0i6IGLEeBpWLTDZIyd0e9IorBHnw52F_6fRySDwfHhXVpaBjA353oKuFLan6CfLryLnY0LWDXBcyub89IKBJcufl92ThA"),
        new("4", "WheelMasters International", 4.7, 320, "Colombo 03",
            "https://lh3.googleusercontent.com/aida-public/AB6AXuB_tfjbsR9sjFSzvFp_Wxp9XXLiwCu8u4V_y3zT_KzqgYd1QjD34eLomSEtOrv4oihwtGTO2w39L9VCOlsMNGn5sXyYZb8Iwxno9xmRdev26eVxllgXQhWqFoWULg75iLzi18n_4qex981kS1TsDUy7Kbt6GTJPyAYrpYOb3XRTHJ1lIJlkIDuZNzdyxZR2b-hjFSRwlcxTF6igdCylTQLn-ITXfbtOzzi3tRa9TaIm2lDnIyuBYAydCN5-AUB0QOqjddqnWytNzmOt"),
        new("5", "Precision Detailing Hub", 4.9, 156, "Battaramulla",
            "https://lh3.googleusercontent.com/aida/ADBb0ugQkf5XV5HNie-SS73roIhjtjB3WFh2al049fD5BPEP4Pl0sOa8d-MpWxU41VdroTMi61piMBubsXZFOHP-UkezL1taXhQsrsOVBcA_IOpDfv4AUmJGFM8Qvr1HZmqlKTQQbXdrY1ARmHMzSgopM_W5Lvt7nPw9WYf9I8D-ByiPIyKKrkB1LfZtUKUQ0cS7FrHTku4YgSwlYrcms2CULPoroT0qonP8GaQtPq1B5kJwo_SE7ykm9xRteOLS"),
    ];

    public static async Task SeedAsync(AppDbContext db, CancellationToken ct = default)
    {
        if (await db.Businesses.AnyAsync(ct))
        {
            return;
        }

        var owner = new AppUser
        {
            Email = "owner@mercoto.dev",
            FullName = "Demo Owner",
            GoogleSubject = "demo-google-subject",
            Provider = AuthProvider.Google,
        };

        var business = new Business
        {
            Name = "Apex Auto Care",
            Address = "24 Galle Road",
            City = "Colombo",
            District = "Colombo",
            Phone = "+94 77 123 4567",
            GoogleMapsUrl = "https://maps.google.com/?q=24+Galle+Road+Colombo",
        };

        var member = new BusinessMembership
        {
            Business = business,
            User = owner,
            Role = BusinessRole.Owner,
        };

        var categoryMechanic = new BusinessServiceCategory
        {
            Business = business,
            Name = "Mechanic",
            Slug = "mechanic",
        };

        var categoryDetailing = new BusinessServiceCategory
        {
            Business = business,
            Name = "Detailing",
            Slug = "detailing",
        };

        var fullService = new BusinessService
        {
            Business = business,
            Category = categoryMechanic,
            Name = "Full service",
            DurationMin = 120,
            PriceMin = 15000,
            PriceMax = 22000,
            IncludesJson = "[\"Engine oil & filter change\",\"Fluid top-ups\",\"Safety check\"]",
        };

        var detailService = new BusinessService
        {
            Business = business,
            Category = categoryDetailing,
            Name = "Premium detail",
            DurationMin = 180,
            PriceMin = 18000,
            PriceMax = 35000,
            IncludesJson = "[\"Exterior wash\",\"Interior vacuum\",\"Tyre dressing\"]",
        };

        var client = new BusinessClient
        {
            Business = business,
            Name = "Nimal Perera",
            Email = "nimal@email.com",
            Phone = "+94 77 123 4567",
        };

        var vehicle = new ClientVehicle
        {
            Client = client,
            Make = "Toyota",
            Model = "Corolla",
            Registration = "CAB-1234",
        };

        var appointment = new BusinessAppointment
        {
            Business = business,
            Client = client,
            Service = fullService,
            StaffName = "Kasun Silva",
            VehicleLabel = "Toyota Corolla · CAB-1234",
            StartAtUtc = DateTime.UtcNow.AddHours(4),
            EndAtUtc = DateTime.UtcNow.AddHours(6),
            Status = AppointmentStatus.Confirmed,
            Price = 18500,
        };

        var quote = new BusinessQuote
        {
            Business = business,
            Client = client,
            VehicleLabel = "Honda Fit · KY-5678",
            Description = "AC not cooling properly, please inspect and quote.",
            Status = QuoteStatus.Pending,
        };

        var quoteLine = new BusinessQuoteLineItem
        {
            Quote = quote,
            Description = "Diagnosis labor",
            Quantity = 1,
            UnitPrice = 3500,
        };

        var chatThread = new BusinessChatThread
        {
            Business = business,
            Client = client,
            ClientName = client.Name,
            VehicleLabel = "Toyota Corolla · CAB-1234",
            UpdatedAtUtc = DateTime.UtcNow.AddHours(-1),
            Messages =
            [
                new BusinessChatMessage
                {
                    Sender = ChatSenderType.Client,
                    Text = "Hi — do you still have service slots this week?",
                    SentAtUtc = DateTime.UtcNow.AddHours(-5),
                    IsReadByBusiness = true,
                },
                new BusinessChatMessage
                {
                    Sender = ChatSenderType.Business,
                    Text = "Hello! Yes, we have bay availability. Which vehicle are you bringing in?",
                    SentAtUtc = DateTime.UtcNow.AddHours(-4.5),
                    IsReadByBusiness = true,
                },
                new BusinessChatMessage
                {
                    Sender = ChatSenderType.Client,
                    Text = "Toyota Corolla 2021. Looking for a full service with brake check.",
                    SentAtUtc = DateTime.UtcNow.AddHours(-1),
                    IsReadByBusiness = false,
                },
            ],
        };

        var notification = new BusinessNotification
        {
            Business = business,
            Type = "chat",
            Title = $"New message from {client.Name}",
            Body = "Toyota Corolla 2021. Looking for a full service with brake check.",
            LinkPath = "/business/dashboard/messages",
        };

        await db.Users.AddAsync(owner, ct);
        await db.Businesses.AddAsync(business, ct);
        await db.BusinessMemberships.AddAsync(member, ct);
        await db.ServiceCategories.AddRangeAsync(categoryMechanic, categoryDetailing);
        await db.Services.AddRangeAsync(fullService, detailService);
        await db.Clients.AddAsync(client, ct);
        await db.ClientVehicles.AddAsync(vehicle, ct);
        await db.Appointments.AddAsync(appointment, ct);
        await db.Quotes.AddAsync(quote, ct);
        await db.QuoteLineItems.AddAsync(quoteLine, ct);
        await db.ChatThreads.AddAsync(chatThread, ct);
        await db.Notifications.AddAsync(notification, ct);

        await db.SaveChangesAsync(ct);
    }
}
