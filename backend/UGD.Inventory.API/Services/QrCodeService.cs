// UGD.Inventory.API/Services/QrCodeService.cs
using QRCoder;

namespace UGD.Inventory.API.Services;

public interface IQrCodeService
{
    // Kreira slika i ja konvertira vo tekst za React
    string GenerateQrCode(string content);

    // Formira URL koe kje se kodira vo samiot QR
    string GenerateAssetQrContent(int assetId, string baseUrl);
}

public class QrCodeService : IQrCodeService
{
    public string GenerateQrCode(string content)
    {
        using var qrGenerator = new QRCodeGenerator();
        // Postaveno na nivo Q za otpornost na fizichki ostetuvinja
        var qrCodeData = qrGenerator.CreateQrCode(content, QRCodeGenerator.ECCLevel.Q);

        using var qrCode = new PngByteQRCode(qrCodeData);
        var qrCodeBytes = qrCode.GetGraphic(10);

        // Se vraka kako string koj moze direktno da se stavi vo <img src="...">
        return Convert.ToBase64String(qrCodeBytes);
    }

    public string GenerateAssetQrContent(int assetId, string baseUrl)
    {
        // Dinamichka pateka do specifikacijata na sredstvoto
        return $"{baseUrl}/assets/{assetId}";
    }
}