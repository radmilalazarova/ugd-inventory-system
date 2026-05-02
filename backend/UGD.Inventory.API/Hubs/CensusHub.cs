// UGD.Inventory.API/Hubs/CensusHub.cs
// SignalR Hub za real-time napredok na popis

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace UGD.Inventory.API.Hubs;

[Authorize]
public class CensusHub : Hub
{
    // Klientot se pridruzuva na grupa za specifichen popis
    // Na toj nacin samo onie koi go gledaat toj popis dobivaat updates
    public async Task JoinCensusGroup(int censusId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, $"census-{censusId}");
    }

    // Klientot ja napusta grupata
    public async Task LeaveCensusGroup(int censusId)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"census-{censusId}");
    }
}