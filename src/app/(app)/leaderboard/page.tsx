'use client';

import { useEffect, useState } from 'react';
import { Flame, Medal, Star, Trophy, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';

interface LeaderboardEntry {
  id: string;
  full_name: string;
  class: string;
  xp_total: number;
  streak_days: number;
  longest_streak: number;
  level: number;
}

interface LeaderboardData {
  leaderboard: LeaderboardEntry[];
  myProfile: LeaderboardEntry | null;
  myRank: number;
}

export default function LeaderboardPage() {
  const [data, setData] = useState<LeaderboardData | null>(null);

  useEffect(() => {
    const load = async () => {
      const res = await fetch('/api/leaderboard');
      if (res.ok) {
        setData(await res.json());
      }
    };
    void load();
  }, []);

  if (!data) return <Card>Loading leaderboard...</Card>;

  const { leaderboard, myProfile, myRank } = data;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {myProfile && (
        <Card className="border-brand-200 bg-gradient-to-r from-brand-50 to-indigo-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-brand-600">Your Stats</p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">{myProfile.full_name}</h2>
              <div className="mt-3 flex items-center gap-6 text-sm text-slate-600">
                <span className="flex items-center gap-1.5">
                  <Trophy className="h-4 w-4 text-amber-500" />
                  Rank #{myRank}
                </span>
                <span className="flex items-center gap-1.5">
                  <Star className="h-4 w-4 text-brand-500" />
                  {myProfile.xp_total} XP
                </span>
                <span className="flex items-center gap-1.5">
                  <Flame className="h-4 w-4 text-orange-500" />
                  {myProfile.streak_days} day streak
                </span>
                <span className="flex items-center gap-1.5">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  Level {myProfile.level}
                </span>
              </div>
            </div>
            <div className="text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-500 text-2xl font-bold text-white">
                {myProfile.level}
              </div>
              <p className="mt-1 text-xs text-slate-500">Level</p>
            </div>
          </div>
        </Card>
      )}

      <Card>
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-slate-900">Leaderboard</h1>
          <p className="text-sm text-slate-500">Top students by XP</p>
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-slate-500">#</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Student</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Level</th>
                <th className="px-4 py-3 text-right font-medium text-slate-500">XP</th>
                <th className="px-4 py-3 text-right font-medium text-slate-500">Streak</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {leaderboard.map((entry, i) => {
                const isMe = entry.id === myProfile?.id;
                return (
                  <tr key={entry.id} className={isMe ? 'bg-brand-50' : ''}>
                    <td className="px-4 py-3 font-medium text-slate-700">
                      {i === 0 ? <Medal className="inline h-4 w-4 text-amber-500" /> :
                       i === 1 ? <Medal className="inline h-4 w-4 text-slate-400" /> :
                       i === 2 ? <Medal className="inline h-4 w-4 text-amber-700" /> :
                       i + 1}
                    </td>
                    <td className="px-4 py-3">
                      <p className={`font-medium ${isMe ? 'text-brand-700' : 'text-slate-900'}`}>
                        {entry.full_name}
                        {isMe && <span className="ml-2 text-xs text-brand-500">(You)</span>}
                      </p>
                      <p className="text-xs text-slate-400">{entry.class}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700">
                        Lv. {entry.level}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900">{entry.xp_total.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex items-center gap-1 text-orange-600">
                        <Flame className="h-3 w-3" />
                        {entry.streak_days}d
                      </span>
                    </td>
                  </tr>
                );
              })}
              {leaderboard.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    No data yet. Start studying to appear on the leaderboard!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-bold text-slate-900">How XP Works</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-2xl">+10 XP</p>
            <p className="mt-1 text-sm text-slate-600">Correct quiz answer</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-2xl">+5 XP</p>
            <p className="mt-1 text-sm text-slate-600">Ask AI tutor a question</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-2xl">+3 XP</p>
            <p className="mt-1 text-sm text-slate-600">Quiz attempt (wrong)</p>
          </div>
        </div>
        <p className="mt-4 text-sm text-slate-500">
          Keep your daily streak alive by studying at least once per day. Your level is calculated from total XP earned.
        </p>
      </Card>
    </div>
  );
}
