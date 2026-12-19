# Firebase Realtime Database Architecture — Campusmate

**Database URL:** `https://campusmate-sprint-2-default-rtdb.asia-southeast1.firebasedatabase.app` (Singapore, Spark Free Tier)

---

## Design Principles
1. **UID-Keyed Private Data:** User profiles, memberships, personal reminders, bookmarks, announcement read flags, notifications, and private messages are scoped by Firebase `auth.uid`.
2. **Role & Membership Separation:** Editable user profile fields live in `/users/{uid}`, while protected role and membership approvals live separately in `/memberships/{uid}` so users cannot self-escalate roles.
3. **No Root Downloads & No Base64 Blobs:** Queries use targeted paths, `.indexOn` rules, and `limitToLast(...)`. Academic resources store verified `https://` links or bundled `/sample-resources/*.pdf` paths (never Base64 strings).
4. **Atomic Workflows:** Lost & Found claim state transitions, recovery confirmation, resource download counters, and Hostel–Day Scholar request acceptance use `runTransaction()` to prevent race conditions.

---

## Realtime Database JSON Tree

```text
/
├── users/{uid}                     # Editable profile & notification/privacy prefs
├── memberships/{uid}               # Protected role (STUDENT|FACULTY|ADMIN|GUEST) & membershipStatus
├── reminders/{uid}/{reminderId}    # Strict $uid private academic planner (indexed: dueDate, isCompleted)
├── resources/{resourceId}          # Study material metadata + approvalStatus (PENDING|APPROVED|REJECTED)
├── userResources/{uid}/
│   ├── bookmarks/{resourceId}      # Private per-user bookmarks (boolean)
│   └── uploads/{resourceId}        # Per-user upload index
├── announcements/{announcementId}  # Staff-published notices (indexed: category, publishedAt, isPinned)
├── announcementReads/{uid}/{id}    # Private per-user read tracking
├── lostFound/{itemId}              # Lost/Found posts with masked phone guard
├── lostFoundClaims/{itemId}/{cid}  # Private verification claims (reporter, claimant, admin only)
├── lostFoundClaimants/{itemId}/{uid} # Participant access flag for private item chat
├── campus/
│   ├── buildings/{id}
│   ├── floors/{id}
│   ├── rooms/{id}
│   ├── laboratories/{id}
│   └── navigationGraph/{nodes,edges}
├── faculty/{facultyId}             # Directory records + optional linkedUid
├── facultyAvailability/{facultyId} # Live status, customNote, isVisible, expiresAt, updatedByUid
├── assistance/{requestId}          # Hostel-Day Scholar workflow + agreedExpense + receiptNote
├── messages/{conversationId}/{mid} # Private chat for ast_{requestId} & lf_{itemId}
├── corrections/{reportId}          # User correction reports (ROOM|CAMPUS_LOCATION|FACULTY|RESOURCE|ANNOUNCEMENT)
├── moderation/{reportId}           # Reported Lost & Found, Assistance, and Resource safety queue
├── notifications/{uid}/{notifId}   # Strict $uid private notifications
└── auditLogs/{logId}               # Append-only staff/admin action log
```

---

## TypeScript Service Layer
All client CRUD operations and real-time `onValue` subscriptions are implemented in [src/lib/rtdb-service.ts](file:///c:/Users/Prash/Desktop/Campusmate/src/lib/rtdb-service.ts) with domain interfaces in [src/types/campus.ts](file:///c:/Users/Prash/Desktop/Campusmate/src/types/campus.ts).
