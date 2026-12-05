/** User-supplied identity and completed scores, with no inferred personal traits. */
export interface SportsTeamIdentity {
  name: string;
}

export interface TeamScore {
  scored: number;
  conceded: number;
}

export interface SportsFormReport {
  team: SportsTeamIdentity;
  earlier: TeamScore & { margin: number };
  recent: TeamScore & { margin: number };
  marginChange: number;
}

/** Compare two supplied games in the order provided. This is descriptive, not predictive. */
export function analyzeSportsForm(team: SportsTeamIdentity, earlier: TeamScore, recent: TeamScore): SportsFormReport {
  if (!team || typeof team.name !== "string" || !team.name.trim() || team.name.trim().length > 80)
    throw new TypeError("Enter a team name of 1–80 characters.");
  for (const score of [earlier, recent]) {
    if (!score || ![score.scored, score.conceded].every((value) => Number.isInteger(value) && value >= 0 && value <= 999))
      throw new RangeError("Scores must be whole numbers from 0 to 999.");
  }
  const earlierMargin = earlier.scored - earlier.conceded;
  const recentMargin = recent.scored - recent.conceded;
  return {
    team: { name: team.name.trim() },
    earlier: { scored: earlier.scored, conceded: earlier.conceded, margin: earlierMargin },
    recent: { scored: recent.scored, conceded: recent.conceded, margin: recentMargin },
    marginChange: recentMargin - earlierMargin,
  };
}
