// UGD.Inventory.API/Services/NotificationService.cs
// Servis za pratenje na push notifikacii preku Firebase Cloud Messaging

using FirebaseAdmin.Messaging;

namespace UGD.Inventory.API.Services;

public interface INotificationService
{
    // Pratи notifikacija do eden ured (FCM token)
    Task<bool> SendNotificationAsync(string fcmToken, string title, string body, Dictionary<string, string>? data = null);

    // Prati notifikacija do tema (site korisnici so taa tema)
    Task<bool> SendToTopicAsync(string topic, string title, string body, Dictionary<string, string>? data = null);
}

public class NotificationService : INotificationService
{
    private readonly ILogger<NotificationService> _logger;

    public NotificationService(ILogger<NotificationService> logger)
    {
        _logger = logger;
    }

    public async Task<bool> SendNotificationAsync(string fcmToken, string title, string body, Dictionary<string, string>? data = null)
    {
        try
        {
            var message = new Message
            {
                Token = fcmToken,
                Notification = new Notification
                {
                    Title = title,
                    Body = body,
                },
                Data = data ?? new Dictionary<string, string>(),
                Android = new AndroidConfig
                {
                    Priority = Priority.High,
                    Notification = new AndroidNotification
                    {
                        Sound = "default",
                        ClickAction = "FLUTTER_NOTIFICATION_CLICK",
                    }
                },
                Apns = new ApnsConfig
                {
                    Aps = new Aps
                    {
                        Sound = "default",
                        Badge = 1,
                    }
                }
            };

            var response = await FirebaseMessaging.DefaultInstance.SendAsync(message);
            _logger.LogInformation("Notifikacija pratena uspesno: {Response}", response);
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Greshka pri pratenje na notifikacija do {Token}", fcmToken);
            return false;
        }
    }

    public async Task<bool> SendToTopicAsync(string topic, string title, string body, Dictionary<string, string>? data = null)
    {
        try
        {
            var message = new Message
            {
                Topic = topic,
                Notification = new Notification
                {
                    Title = title,
                    Body = body,
                },
                Data = data ?? new Dictionary<string, string>(),
                Android = new AndroidConfig
                {
                    Priority = Priority.High,
                },
                Apns = new ApnsConfig
                {
                    Aps = new Aps
                    {
                        Sound = "default",
                    }
                }
            };

            var response = await FirebaseMessaging.DefaultInstance.SendAsync(message);
            _logger.LogInformation("Notifikacija pratena do tema {Topic}: {Response}", topic, response);
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Greshka pri pratenje na notifikacija do tema {Topic}", topic);
            return false;
        }
    }
}