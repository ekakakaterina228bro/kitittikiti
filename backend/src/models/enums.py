from enum import Enum

class UserRole(str, Enum):
    REGULAR = "REGULAR"
    SUPPORT = "SUPPORT"

class TicketStatus(str, Enum):
    Open = "Open"
    InProgress = "InProgress"
    Resolved = "Resolved"
    Closed = "Closed"
    Cancelled = "Cancelled"
