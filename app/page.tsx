"use client";

import { useState, useEffect, useCallback } from "react";
import { activities, categories, voters, type Activity } from "@/lib/activities";

type Votes = Record<string, Record<string, number>>;

function StarRating({
  activityId,
  voterKey,
  color,
  value,
  onVote,
}: {
  activityId: string;
  voterKey: string;
  color: string;
  value: number;
  onVote: (activityId: string, voter: string, rating: number) => void;
}) {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex gap-[1px]">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          className="w-7 h-7 text-lg leading-none border-none bg-transparent cursor-pointer transition-transform hover:scale-110"
          style={{ color: n <= (hover || value) ? color : "#ddd" }}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onVote(activityId, voterKey, value === n ? 0 : n)}
        >
          ★
        </button>
      ))}
    </div>
  );
}

function ActivityCard({
  activity,
  votes,
  onVote,
}: {
  activity: Activity;
  votes: Record<string, number>;
  onVote: (activityId: string, voter: string, rating: number) => void;
}) {
  return (
    <div className="bg-white border border-[#e8e8e8] rounded-xl p-4 mb-2 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start gap-3 flex-wrap">
        <div className="flex-1 min-w-[260px]">
          <div className="font-bold text-[0.95rem]">
            {activity.url ? (
              <a
                href={activity.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#1a1a2e] no-underline border-b border-dashed border-[#bbb] hover:text-[#4338ca] hover:border-[#4338ca]"
              >
                {activity.name} ↗
              </a>
            ) : (
              activity.name
            )}
          </div>
          <div className="text-[0.82rem] text-[#666] mt-0.5 mb-1.5">
            {activity.desc}
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {activity.date && (
              <span className="text-[0.7rem] px-2 py-0.5 rounded-lg font-semibold bg-[#fef3c7] text-[#92400e]">
                {activity.date}
              </span>
            )}
            {activity.bookAhead && (
              <span className="text-[0.7rem] px-2 py-0.5 rounded-lg font-semibold bg-[#fee2e2] text-[#991b1b]">
                Book ahead
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-3 items-center flex-shrink-0">
          {voters.map((v) => (
            <div key={v.key} className="text-center">
              <div
                className="text-[0.68rem] font-bold mb-1 tracking-wide"
                style={{ color: v.color }}
              >
                {v.label}
              </div>
              <StarRating
                activityId={activity.id}
                voterKey={v.key}
                color={v.color}
                value={votes[v.key] || 0}
                onVote={onVote}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [votes, setVotes] = useState<Votes>({});
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const fetchVotes = useCallback(async () => {
    try {
      const res = await fetch("/api/votes");
      const data = await res.json();
      setVotes(data);
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    fetchVotes();
    const interval = setInterval(fetchVotes, 8000);
    return () => clearInterval(interval);
  }, [fetchVotes]);

  const handleVote = async (
    activityId: string,
    voter: string,
    rating: number
  ) => {
    // Optimistic update
    setVotes((prev) => ({
      ...prev,
      [activityId]: { ...(prev[activityId] || {}), [voter]: rating },
    }));

    setSaving(true);
    try {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activityId, voter, rating }),
      });
      const data = await res.json();
      setVotes(data);
      setLastSaved(new Date().toLocaleTimeString());
    } catch {
      // revert on fail
      fetchVotes();
    }
    setSaving(false);
  };

  const getRanked = () => {
    return activities
      .map((a) => {
        const v = votes[a.id] || {};
        const total = voters.reduce((sum, vt) => sum + (v[vt.key] || 0), 0);
        return { ...a, votes: v, total };
      })
      .filter((a) => a.total > 0)
      .sort((a, b) => b.total - a.total);
  };

  const exportResults = () => {
    const ranked = getRanked();
    let text = "MEXICO CITY TRIP — ACTIVITY RANKINGS\n=====================================\n\n";
    if (!ranked.length) {
      text += "No votes yet!\n";
    } else {
      ranked.forEach((a, i) => {
        text += `${i + 1}. ${a.name} (${a.total}/20)\n`;
        voters.forEach((v) => {
          text += `   ${v.label}: ${a.votes[v.key] || 0}/5\n`;
        });
        if (a.date) text += `   Date: ${a.date}\n`;
        if (a.url) text += `   Link: ${a.url}\n`;
        text += "\n";
      });
    }
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const ranked = getRanked();

  return (
    <main className="max-w-[960px] mx-auto px-5 py-6">
      <h1 className="text-3xl font-bold text-center text-[#1a1a2e] mb-1">
        Mexico City
      </h1>
      <p className="text-center text-[#777] text-sm mb-1">
        What Do We Want To Do?
      </p>
      <p className="text-center text-[#999] text-xs mb-4">
        March 6–21, 2026 · La Condesa
      </p>

      {/* Timeline */}
      <div className="flex justify-center gap-2 mb-5 flex-wrap">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#f3e8ff] text-[#6b21a8]">
          Leslie & Ed: Mar 6–21
        </span>
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#dbeafe] text-[#1e40af]">
          Gabriel: Mar 6–15
        </span>
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#fef3c7] text-[#92400e]">
          All Together: Mar 13–15
        </span>
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#dcfce7] text-[#166534]">
          Charlie: Mar 13–21
        </span>
      </div>

      {/* Instructions */}
      <div className="bg-white border border-[#e5e5e5] rounded-xl p-4 mb-4 text-sm text-[#555]">
        <strong className="text-[#333]">How this works:</strong> Rate each
        activity 1–5 stars based on interest. Click a star to rate, click the
        same star again to clear. Everyone&apos;s votes save automatically and
        sync live — refresh to see others&apos; ratings.
        {lastSaved && (
          <span className="text-[#999] text-xs ml-2">
            {saving ? "Saving..." : `Last saved: ${lastSaved}`}
          </span>
        )}
      </div>

      {/* March 14 note */}
      <div className="bg-[#fff7ed] border-l-4 border-[#f59e0b] px-4 py-3 mb-5 rounded-r-lg text-sm text-[#78350f]">
        <strong>Sat Mar 14:</strong> Special dinner night with everyone — venue
        TBD. Working on Pujol, Quintonil, or an equally great backup.
      </div>

      {/* Categories */}
      {categories.map((cat) => {
        const items = activities.filter((a) => a.category === cat.key);
        if (!items.length) return null;
        return (
          <div key={cat.key} className="mb-6">
            <div
              className="text-[1.05rem] font-bold px-3.5 py-2 rounded-lg mb-2.5"
              style={{ background: cat.bg, color: cat.color }}
            >
              {cat.label}
            </div>
            {items.map((a) => (
              <ActivityCard
                key={a.id}
                activity={a}
                votes={votes[a.id] || {}}
                onVote={handleVote}
              />
            ))}
          </div>
        );
      })}

      {/* Summary */}
      <div className="bg-white border-2 border-[#1a1a2e] rounded-xl p-5 mt-8">
        <h2 className="text-lg font-bold text-[#1a1a2e] mb-3">
          Rankings
        </h2>
        {ranked.length === 0 ? (
          <p className="text-sm text-[#999]">
            Vote above to see rankings here.
          </p>
        ) : (
          <div className="space-y-1">
            {ranked.map((a, i) => (
              <div
                key={a.id}
                className="flex justify-between items-center py-1.5 border-b border-[#f0f0f0] text-sm flex-wrap gap-1"
              >
                <span>
                  <strong>{i + 1}.</strong> {a.name}
                </span>
                <div className="flex items-center gap-2">
                  <div className="flex gap-2 text-xs">
                    {voters.map((v) => (
                      <span key={v.key} style={{ color: v.color }}>
                        {v.label[0]}:{a.votes[v.key] || 0}
                      </span>
                    ))}
                  </div>
                  <span className="font-bold text-sm min-w-[45px] text-right">
                    {a.total}/20
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        onClick={exportResults}
        className="block mx-auto mt-5 px-6 py-2.5 bg-[#1a1a2e] text-white rounded-lg font-semibold text-sm cursor-pointer hover:bg-[#2d2d5e] transition-colors"
      >
        {copied ? "Copied!" : "Copy Results to Clipboard"}
      </button>

      <p className="text-center text-[10px] text-[#ccc] mt-6">
        Fine Family · CDMX 2026
      </p>
    </main>
  );
}
