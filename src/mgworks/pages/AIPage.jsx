import React from "react";
import { motion } from "framer-motion";
import { PageHeader, GlassCard, Badge } from "../components/ui";
import { aiInsights } from "../mockData";

export default function AIPage() {
  return (
    <div className="mg-page">
      <PageHeader
        title="Operational intelligence"
        subtitle="Composable insight cards styled for MG Works — snap in your embeddings + policy guardrails."
      />
      <div className="grid gap-4 lg:grid-cols-3">
        {aiInsights.map((insight, idx) => (
          <motion.div
            key={insight.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.06 }}
          >
            <GlassCard className="h-full">
              <Badge variant={insight.impact === "high" ? "warning" : insight.impact === "medium" ? "default" : "neutral"}>
                {insight.impact} impact
              </Badge>
              <h3 className="mt-4 font-display text-lg font-semibold text-mg-text">{insight.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mg-muted">{insight.body}</p>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
