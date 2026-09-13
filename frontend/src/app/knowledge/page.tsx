"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import ForceGraph2D from "react-force-graph-2d";
import { TopBar } from "@/components/layout/TopBar";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";

interface GraphNode {
  id: string;
  name: string;
  type: "concept" | "document" | "course";
  definition?: string;
  metadata?: any;
}

interface GraphLink {
  source: string;
  target: string;
  relation: string;
}

interface KnowledgeGraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

// Mock data based on typical academic structures to demonstrate the "Real" visualization.
// In a production scenario, this will be fetched from /api/v1/knowledge/graph
const MOCK_GRAPH_DATA: KnowledgeGraphData = {
  nodes: [
    { id: "c1", name: "Neural Networks", type: "concept", definition: "A series of algorithms that endeavors to recognize underlying relationships in a set of data through a process that mimics the way the human brain operates." },
    { id: "c2", name: "Backpropagation", type: "concept", definition: "The central mechanism by which neural networks learn, updating weights based on the error gradient." },
    { id: "c3", name: "Gradient Descent", type: "concept", definition: "An optimization algorithm used to minimize some function by iteratively moving in the direction of steepest descent." },
    { id: "c4", name: "Transformers", type: "concept", definition: "A deep learning model that adopts the mechanism of attention, weighing the significance of each part of the input data." },
    { id: "c5", name: "Attention Mechanism", type: "concept", definition: "A component that allows the model to focus on specific parts of the input sequence when producing an output." },
    { id: "d1", name: "DL_Lecture_01.pdf", type: "document", metadata: { course: "CS101", subject: "Intro to DL" } },
    { id: "d2", name: "Attention_Paper.pdf", type: "document", metadata: { course: "CS101", subject: "Transformers" } },
    { id: "d3", name: "Optimization_Notes.txt", type: "document", metadata: { course: "CS101", subject: "Calculus" } },
    { id: "cr1", name: "CS101: Deep Learning", type: "course" },
  ],
  links: [
    { source: "c1", target: "c2", relation: "implemented via" },
    { source: "c2", target: "c3", relation: "uses" },
    { source: "c4", target: "c5", relation: "based on" },
    { source: "c1", target: "c4", relation: "evolved into" },
    { source: "d1", target: "c1", relation: "discusses" },
    { source: "d2", target: "c4", relation: "discusses" },
    { source: "d2", target: "c5", relation: "discusses" },
    { source: "d3", target: "c3", relation: "discusses" },
    { source: "cr1", target: "c1", relation: "covers" },
    { source: "cr1", target: "c4", relation: "covers" },
    { source: "cr1", target: "d1", relation: "contains" },
    { source: "cr1", target: "d2", relation: "contains" },
  ],
};

export default function KnowledgePage() {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showLegend, setShowLegend] = useState(true);
  const [graphData, setGraphData] = useState<KnowledgeGraphData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const fgRef = useRef<any>();

  const navItems = [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Courses", path: "/courses" },
    { label: "Documents", path: "/documents" },
    { label: "Knowledge", path: "/knowledge" },
    { label: "Chat", path: "/chat" },
  ];

  useEffect(() => {
    async function loadGraph() {
      setIsLoading(true);
      try {
        // In real implementation: const data = await knowledgeApi.getGraph();
        // For now, we use the mock data to build the visualization first.
        await new Promise(resolve => setTimeout(resolve, 800)); // Simulate network delay
        setGraphData(MOCK_GRAPH_DATA);
      } catch (e) {
        console.error("Failed to load knowledge graph", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadGraph();
  }, []);

  const handleNodeClick = (node: any) => {
    setSelectedNode(node);
    // Center the graph on the selected node
    fgRef.current?.centerAt(node.x, node.y, 1000);
    fgRef.current?.zoom(2, 1000);
  };

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen bg-[var(--bg-canvas)] overflow-hidden">
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
        <div className="flex-1 flex items-center justify-center">
          <Skeleton width={400} height={400} className="rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen bg-[var(--bg-canvas)] overflow-hidden font-sans">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden relative">
        <TopBar
          title="Knowledge Graph"
          onMenuToggle={() => setIsSidebarOpen(true)}
        />

        <div className="flex items-center gap-2 px-8 py-2 bg-[var(--bg-surface)] border-b border-[var(--border)]">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              fgRef.current?.zoomToFit(400, 400, 100);
            }}
            className="text-xs"
          >
            Reset View
          </Button>
          <Button
            variant={showLegend ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setShowLegend(!showLegend)}
            className="text-xs"
          >
            Legend
          </Button>
        </div>

        {/* Graph Container */}
        <div className="flex-1 bg-[var(--bg-canvas)] relative cursor-grab active:cursor-grabbing">
          {graphData ? (
            <ForceGraph2D
              ref={fgRef}
              graphData={graphData}
              nodeLabel="name"
              nodeAutoColorBy="type"
              nodeCanvasObject={(node: any, ctx, globalScale) => {
                const label = node.name;
                const fontSize = 12 / globalScale;
                ctx.font = `${fontSize}px Inter`;

                // Node circle
                ctx.beginPath();
                ctx.arc(node.x, node.y, 5, 0, 2 * Math.PI, false);
                ctx.fillStyle = node.type === "concept" ? "#3B82F6" : node.type === "document" ? "#10B981" : "#A855F7";
                ctx.fill();

                // Text label
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillStyle = "var(--fg-primary)";
                ctx.fillText(label, node.x, node.y + 8);
              }}
              linkDirectionalArrowLength={3.5}
              linkDirectionalArrowRelationType="source-target"
              onNodeClick={handleNodeClick}
              backgroundColor="transparent"
              linkColor={() => "var(--border)"}
              linkWidth={1}
            />
          ) : (
            <EmptyState title="No Graph Data" description="We couldn't find any concepts to map." />
          )}

          {/* Floating Instructions */}
          <div className="absolute bottom-8 left-8 p-3 bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg text-xs text-[var(--fg-secondary)] shadow-sm pointer-events-none hidden md:block">
            Drag to move • Scroll to zoom • Click node for details
          </div>

          {/* Legend Panel */}
          {showLegend && (
            <div className="absolute top-8 left-8 p-4 bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl shadow-lg z-10 animate-in fade-in slide-in-from-left-4 duration-300">
              <h4 className="text-xs font-bold text-[var(--fg-muted)] uppercase mb-3 tracking-wider">Graph Legend</h4>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-xs text-[var(--fg-secondary)]">
                  <div className="w-3 h-3 rounded-full bg-blue-500" /> Concept
                </div>
                <div className="flex items-center gap-2 text-xs text-[var(--fg-secondary)]">
                  <div className="w-3 h-3 rounded-full bg-green-500" /> Document
                </div>
                <div className="flex items-center gap-2 text-xs text-[var(--fg-secondary)]">
                  <div className="w-3 h-3 rounded-full bg-purple-500" /> Course
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Detail Drawer */}
        {selectedNode && (
          <div className={`
            absolute z-10 bg-[var(--bg-surface)] border border-[var(--border)] shadow-2xl p-6 animate-in transition-all duration-300
            ${selectedNode.type === "concept" ? "border-blue-500/30" : selectedNode.type === "document" ? "border-green-500/30" : "border-purple-500/30"}
            ${"top-20 right-8 w-80 rounded-2xl slide-in-from-right md:block hidden"}
            ${"bottom-0 left-0 right-0 rounded-t-3xl slide-in-from-bottom md:hidden block"}
          `}>
            <div className="flex justify-between items-start mb-4">
              <div className="flex flex-col">
                <Badge variant={selectedNode.type === "concept" ? "info" : selectedNode.type === "document" ? "success" : "default"} className="w-fit mb-2">
                  {selectedNode.type.toUpperCase()}
                </Badge>
                <h3 className="text-xl font-bold text-[var(--fg-primary)]">{selectedNode.name}</h3>
              </div>
              <button onClick={() => setSelectedNode(null)} className="text-[var(--fg-muted)] hover:text-[var(--fg-primary)] transition-colors p-2">
                ✕
              </button>
            </div>

            <div className="flex flex-col gap-6 max-h-[70vh] overflow-y-auto">
              {selectedNode.definition && (
                <div>
                  <h4 className="text-xs font-bold text-[var(--fg-muted)] uppercase mb-2">Definition</h4>
                  <p className="text-sm text-[var(--fg-secondary)] leading-relaxed">
                    {selectedNode.definition}
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <h4 className="text-xs font-bold text-[var(--fg-muted)] uppercase mb-2">Related Knowledge</h4>
                <div className="flex flex-col gap-2">
                  {graphData?.links.filter(l => l.source === selectedNode.id || l.target === selectedNode.id).map((link, idx) => {
                    const otherNodeId = link.source === selectedNode.id ? link.target : link.source;
                    const otherNode = graphData?.nodes.find(n => n.id === otherNodeId);
                    return (
                      <div key={idx} className="flex items-center justify-between p-2 rounded-md bg-[var(--bg-surface-alt)] border border-[var(--border)] text-xs group cursor-pointer hover:border-[var(--accent)] transition-all" onClick={() => handleNodeClick({ ...otherNode, x: 0, y: 0 })}>
                        <span className="text-[var(--fg-secondary)]">{link.relation}</span>
                        <span className="font-semibold text-[var(--fg-primary)] group-hover:text-[var(--accent)] transition-colors">{otherNode?.name}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {selectedNode.type === "document" && (
                <Button
                  variant="primary"
                  className="w-full"
                  onClick={() => router.push(`/documents/${selectedNode.id}`)}
                >
                  Open Document
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
