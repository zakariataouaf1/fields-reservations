import React from "react";

export default function TournamentRules() {
  return (
    <div>
      <p className="mb-4">
        Please read and follow all tournament rules carefully. Violations may
        result in disqualification.
      </p>
      <ul className="list-disc list-inside space-y-2">
        <li>All matches must be played on scheduled time</li>
        <li>Teams have 15 minutes grace period</li>
        <li>No cheating or exploiting allowed</li>
        <li>Respect all players and staff</li>
      </ul>
    </div>
  );
}
