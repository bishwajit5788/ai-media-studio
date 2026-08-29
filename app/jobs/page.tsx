'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ProcessingJob } from '@/lib/db';

export default function JobsDashboardPage() {
  const [jobs, setJobs] = useState<ProcessingJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const fetchJobs = async () => {
    try {
      const params = new URLSearchParams();
      if (filterType !== 'all') params.append('type', filterType);
      if (filterStatus !== 'all') params.append('status', filterStatus);

      const res = await fetch(`/api/v1/jobs?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setJobs(data.jobs || []);
      }
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
    const interval = setInterval(fetchJobs, 4000);
    return () => clearInterval(interval);
  }, [filterType, filterStatus]);

  const typeLabels: Record<string, string> = {
    photo_bg_remove: 'Photo BG Removal',
    video_bg_remove: 'Video BG Removal',
    photo_enhance: 'Photo Enhance',
    video_enhance: 'Video Topaz Enhance',
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-1">
            <span className="gradient-text">Studio Jobs</span> History
          </h1>
          <p className="text-sm text-text-secondary">
            Track, review, and download your processed media tasks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/bg-remover" className="btn-secondary py-2 px-3 text-xs font-medium">
            + BG Remover
          </Link>
          <Link href="/enhancer" className="btn-primary py-2 px-3 text-xs font-semibold">
            + AI Enhancer
          </Link>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-border-subtle">
        {/* Type Filter */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'All Jobs' },
            { id: 'photo_bg_remove', label: 'Photo BG' },
            { id: 'video_bg_remove', label: 'Video BG' },
            { id: 'photo_enhance', label: 'Photo Enhance' },
            { id: 'video_enhance', label: 'Video Enhance' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filterType === tab.id ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-[0_0_10px_rgba(139,92,246,0.2)]' : 'text-text-muted hover:text-white hover:bg-white/[0.03]'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-text-muted">Status:</span>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-card border border-border-subtle text-foreground text-xs rounded-lg px-2.5 py-1 focus:outline-none focus:border-purple-400"
          >
            <option value="all">All Statuses</option>
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
            <option value="queued">Queued</option>
          </select>
        </div>
      </div>

      {/* Jobs List */}
      {loading && jobs.length === 0 ? (
        <div className="text-center py-20">
          <div className="mx-auto mb-3 h-10 w-10 rounded-full border-2 border-purple-500/20 border-t-purple-500 animate-spin" />
          <p className="text-xs text-text-muted">Loading your studio jobs...</p>
        </div>
      ) : jobs.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center max-w-md mx-auto my-8">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.03] text-text-muted">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
          </div>
          <h3 className="text-base font-semibold text-foreground mb-1">No Jobs Found</h3>
          <p className="text-xs text-text-muted mb-6">
            You haven't run any media processing jobs matching this filter yet.
          </p>
          <Link href="/bg-remover" className="btn-primary py-2 px-4 text-xs font-semibold">
            Start Your First Job
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {jobs.map((job) => {
            const isCompleted = job.status === 'completed';
            const isRunning = job.status === 'processing' || job.status === 'queued';
            const isPhoto = job.type.includes('photo');

            return (
              <div
                key={job.id}
                className="gradient-border rounded-xl bg-card hover:bg-card-hover p-4 flex flex-col justify-between transition-all group"
              >
                <div>
                  {/* Top Row: Type and Status */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-semibold text-purple-400 uppercase tracking-wider">
                      {typeLabels[job.type] || job.type}
                    </span>

                    {job.status === 'completed' && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-medium">
                        Completed
                      </span>
                    )}
                    {job.status === 'processing' && (
                      <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-medium flex items-center gap-1">
                        <span className="h-1 w-1 rounded-full bg-purple-400 animate-spin" />
                        {job.progress}%
                      </span>
                    )}
                    {job.status === 'queued' && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 text-[10px] font-medium">
                        Queued
                      </span>
                    )}
                    {job.status === 'failed' && (
                      <span className="px-2 py-0.5 rounded-full bg-red-500/15 text-red-300 text-[10px] font-medium">
                        Failed
                      </span>
                    )}
                  </div>

                  {/* Thumbnail / Media Container */}
                  <Link href={`/jobs/${job.id}`} className="block mb-3 relative rounded-lg overflow-hidden border border-border-subtle bg-[#0a0a18] aspect-video">
                    {isPhoto ? (
                      <img
                        src={isCompleted && job.processedFileUrl ? job.processedFileUrl : job.originalFileUrl}
                        alt="Thumbnail"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-black/40">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-purple-400">
                          <polygon points="5 3 19 12 5 21 5 3" />
                        </svg>
                      </div>
                    )}

                    {/* Progress overlay while running */}
                    {isRunning && (
                      <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                        <div className="w-full text-center">
                          <div className="text-xs font-semibold text-purple-300 mb-1">{job.progress}%</div>
                          <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-purple-500 to-blue-500" style={{ width: `${job.progress}%` }} />
                          </div>
                        </div>
                      </div>
                    )}
                  </Link>

                  {/* File Name & Parameters */}
                  <h4 className="text-sm font-bold text-foreground truncate mb-1">
                    {job.originalFileName}
                  </h4>
                  <div className="text-[11px] text-text-muted flex items-center justify-between mb-3">
                    <span>{new Date(job.createdAt).toLocaleDateString()}</span>
                    <span>{job.creditCost} Credits</span>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="flex items-center gap-2 pt-2 border-t border-white/[0.04]">
                  <Link
                    href={`/jobs/${job.id}`}
                    className="btn-secondary py-1.5 px-3 text-xs flex-1 text-center font-medium"
                  >
                    View Status
                  </Link>
                  {isCompleted && (
                    <a
                      href={`/api/v1/jobs/${job.id}/download?target=processed`}
                      download
                      className="p-1.5 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 transition-colors"
                      title="Download Result"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
