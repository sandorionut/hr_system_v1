using Application.LeaveRequest;
using Application.LeaveRequest.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LeaveRequestController(ILeaveRequestRepository leaveRequestRepository) : ControllerBase
{
    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpPost("me/create-new-leave-request")]
    [Authorize(Roles = "Employee, Manager")]
    public async Task<IActionResult> CreateNewLeaveRequest(CreateNewLeaveRequestDto createNewLeaveRequestDto)
    {
        await leaveRequestRepository.CreateNewLeaveRequestAsync(UserId, createNewLeaveRequestDto);
        return Ok("New leave request created");
    }

    [HttpPut("approve-leave-request/{id:int}")]
    [Authorize(Roles = "Manager")]
    public async Task<IActionResult> ApproveLeaveRequest(int id)
    {
        await leaveRequestRepository.ApproveLeaveRequestAsync(id, UserId);
        return Ok("Leave request approved.");
    }

    [HttpPut("reject-leave-request/{id:int}")]
    [Authorize(Roles = "Manager")]
    public async Task<IActionResult> RejectLeaveRequest(int id)
    {
        await leaveRequestRepository.RejectLeaveRequestAsync(id, UserId);
        return Ok("Leave request rejected.");
    }

    [HttpGet("me/leave-requests")]
    [Authorize(Roles = "Employee, Manager")]
    public async Task<ActionResult<IReadOnlyList<MyLeaveRequestsDto>>> GetMyLeaveRequests()
    {
        var items = await leaveRequestRepository.GetLeaveRequestsAsync(UserId);
        return Ok(items);
    }

    [HttpGet("department/leave-requests")]
    [Authorize(Roles = "Manager")]
    public async Task<ActionResult<IReadOnlyList<DepartmentLeaveRequestDto>>> GetDepartmentLeaveRequests()
    {
        var leaveRequests = await leaveRequestRepository.GetDepartmentLeaveRequests(UserId);
        return Ok(leaveRequests);
    }
}

