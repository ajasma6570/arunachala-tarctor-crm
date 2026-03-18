"use client";

import { getDashboardSummary } from "@/lib/api/dashboard";
import { ApiResponse } from "@/types/common";
import { DashboardFilter, DashboardSummary } from "@/types/dashboard";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

import {
  Users,
  PhoneCall,
  CalendarCheck,
  CheckCircle2,
  Droplets,
  Settings,
  PhoneForwarded,
  Clock
} from "lucide-react";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  CardContent
} from "@/components/ui/card";
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import { Label } from "@/components/ui/label";

export default function Page() {
  const [filter, setFilter] = useState<DashboardFilter>(DashboardFilter.TODAY);
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  const { data: response, isLoading } = useQuery<ApiResponse<DashboardSummary>>({
    queryKey: ["dashboard", filter, startDate, endDate],
    queryFn: () => getDashboardSummary({ filter, startDate, endDate }),
    refetchOnWindowFocus: true,
  });

  const summary = response?.data;

  const stats = [
    {
      title: "Total Customers",
      value: summary?.totalCustomers ?? 0,
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-100/50",
      description: "Registered customers in system",
    },
    {
      title: "Calls Done",
      value: summary?.callsDone ?? 0,
      icon: PhoneCall,
      color: "text-indigo-600",
      bgColor: "bg-indigo-100/50",
      description: "Total calls logged with customers",
    },
    {
      title: "Pending Calls",
      value: summary?.pendingCalls ?? 0,
      icon: PhoneForwarded,
      color: "text-orange-600",
      bgColor: "bg-orange-100/50",
      description: "Calls waiting to be made",
    },
    {
      title: "Services Booked",
      value: summary?.servicesBooked ?? 0,
      icon: CalendarCheck,
      color: "text-amber-600",
      bgColor: "bg-amber-100/50",
      description: "Scheduled services pending",
    },
    {
      title: "Pending Services",
      value: summary?.pendingServices ?? 0,
      icon: Clock,
      color: "text-orange-600",
      bgColor: "bg-orange-100/50",
      description: "Services awaiting action",
    },
    {
      title: "Services Completed",
      value: summary?.servicesCompleted ?? 0,
      icon: CheckCircle2,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100/50",
      description: "Successfully finished services",
    },
    {
      title: "Engine Oil Pending",
      value: summary?.engineOilPending ?? 0,
      icon: Droplets,
      color: "text-rose-600",
      bgColor: "bg-rose-100/50",
      description: "Pending engine oil changes",
    },
    {
      title: "Transmission Oil Pending",
      value: summary?.transmissionOilPending ?? 0,
      icon: Settings,
      color: "text-violet-600",
      bgColor: "bg-violet-100/50",
      description: "Pending transmission oil works",
    },
  ];

  const trendChartConfig = {
    calls: {
      label: "Calls",
      color: "#f59e0b", // Amber for calls
    },
    servicesCompleted: {
      label: "Services Completed",
      color: "#10b981", // Emerald for services
    },
  };

  const pieChartData = [
    { service: "engineOil", value: summary?.engineOilCompleted ?? 0, fill: "var(--color-engineOil)" },
    { service: "transmissionOil", value: summary?.transmissionOilCompleted ?? 0, fill: "var(--color-transmissionOil)" },
  ];

  const pieChartConfig = {
    engineOil: {
      label: "Engine Oil",
      color: "#f97316", // Orange
    },
    transmissionOil: {
      label: "Transmission Oil",
      color: "#8b5cf6", // Violet
    },
  };

  const trendData = summary?.trendData || [];
  const technicianStats = summary?.technicianStats || [];

  return (
    <div className="flex flex-1 flex-col gap-6 pt-0 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-muted-foreground mt-1">
            Monitor your business performance and service metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <Select
            value={filter}
            onValueChange={(value) => setFilter(value as DashboardFilter)}
          >
            <Label className="text-lg">Filter by:</Label>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={DashboardFilter.TODAY}>Today</SelectItem>
              <SelectItem value={DashboardFilter.WEEKLY}>Weekly</SelectItem>
              <SelectItem value={DashboardFilter.MONTHLY}>Monthly</SelectItem>
              <SelectItem value={DashboardFilter.YEARLY}>Yearly</SelectItem>
              <SelectItem value={DashboardFilter.CUSTOM}>
                Custom Range
              </SelectItem>
            </SelectContent>
          </Select>

          {filter === DashboardFilter.CUSTOM && (
            <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2 duration-300">
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-auto"
              />
              <span className="text-muted-foreground">to</span>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-auto"
              />
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading
          ? Array.from({ length: 8 }).map((_, i) => (
              <Card key={i} className="shadow-none">
                <CardHeader className="flex items-center justify-between">
                  <div className="space-y-3 w-full">
                    <Skeleton className="h-10 w-32 mb-2" />
                    <Skeleton className="h-8 w-24" />
                  </div>
                  <Skeleton className="h-10 w-10 rounded-lg" />
                </CardHeader>
              </Card>
            ))
          : stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.title} className="shadow-none flex flex-col justify-center">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div className="space-y-1">
                      <CardDescription className="text-sm font-medium text-muted-foreground">
                        {stat.title}
                      </CardDescription>
                      <CardTitle className="text-3xl font-semibold tabular-nums">
                        {stat.value}
                      </CardTitle>
                    </div>
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-lg ${stat.bgColor}`}
                    >
                      <Icon className={`size-5 ${stat.color}`} />
                    </div>
                  </CardHeader>
                </Card>
              );
            })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {isLoading ? (
          <>
            <Card className="shadow-none border border-border/50 lg:col-span-2">
              <CardHeader>
                <Skeleton className="h-6 w-40 mb-2" />
                <Skeleton className="h-4 w-60" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-[350px] w-full rounded-lg" />
              </CardContent>
            </Card>
            <Card className="shadow-none border border-border/50 lg:col-span-1">
              <CardHeader>
                <Skeleton className="h-6 w-40 mb-2" />
                <Skeleton className="h-4 w-60" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-[350px] w-full rounded-lg" />
              </CardContent>
            </Card>
          </>
        ) : (
          <>
            <Card className="shadow-none border border-border/50 lg:col-span-2">
              <CardHeader>
                <CardTitle>Activity Trend</CardTitle>
                <CardDescription>
                  Overview of calls and completed services over time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={trendChartConfig} className="h-[350px] w-full">
                  <AreaChart
                    data={trendData}
                    margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="fillCalls" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-calls)" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="var(--color-calls)" stopOpacity={0.1} />
                      </linearGradient>
                      <linearGradient id="fillServices" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-servicesCompleted)" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="var(--color-servicesCompleted)" stopOpacity={0.1} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" />
                    <XAxis
                      dataKey="label"
                      axisLine={false}
                      tickLine={false}
                      tickMargin={10}
                    />
                    <YAxis axisLine={false} tickLine={false} tickMargin={10} />
                    <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent />}
                    />
                    <ChartLegend content={<ChartLegendContent />} />
                    <Area
                      type="monotone"
                      dataKey="calls"
                      stroke="var(--color-calls)"
                      fill="url(#fillCalls)"
                      stackId="1"
                    />
                    <Area
                      type="monotone"
                      dataKey="servicesCompleted"
                      stroke="var(--color-servicesCompleted)"
                      fill="url(#fillServices)"
                      stackId="2"
                    />
                  </AreaChart>
                </ChartContainer>
              </CardContent>
            </Card>
            
            <Card className="shadow-none border border-border/50 lg:col-span-1">
              <CardHeader>
                <CardTitle>Service Distribution</CardTitle>
                <CardDescription>
                  Breakdown of completed oil services
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center justify-center">
                <ChartContainer config={pieChartConfig} className="h-[350px] w-full">
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      dataKey="value"
                      nameKey="service"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <ChartLegend content={<ChartLegendContent />} />
                  </PieChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-1">
        {isLoading ? (
          <Card className="shadow-none border border-border/50">
            <CardHeader>
              <Skeleton className="h-6 w-40 mb-2" />
              <Skeleton className="h-4 w-60" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-60 w-full rounded-lg" />
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-none border border-border/50">
            <CardHeader>
              <CardTitle>Technician Performance</CardTitle>
              <CardDescription>
                Detailed breakdown of pending and completed jobs per technician
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto w-full">
                <table className="w-full text-sm text-left border-collapse">
                  <thead className="bg-muted/50 text-muted-foreground uppercase text-xs">
                    <tr>
                      <th className="px-4 py-3 font-medium border-b">Technician</th>
                      <th className="px-4 py-3 font-medium border-b text-center">Scheduled</th>
                      <th className="px-4 py-3 font-medium border-b text-center text-rose-600">Engine Oil Pending</th>
                      <th className="px-4 py-3 font-medium border-b text-center text-violet-600">Trans. Oil Pending</th>
                      <th className="px-4 py-3 font-medium border-b text-center text-emerald-600">Completed Engine Oil</th>
                      <th className="px-4 py-3 font-medium border-b text-center text-emerald-600">Completed Trans. Oil</th>
                      <th className="px-4 py-3 font-medium border-b text-center text-blue-600">Total Completed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {technicianStats.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                          No technician data available for the selected period.
                        </td>
                      </tr>
                    ) : (
                      technicianStats.map((tech) => (
                        <tr key={tech.technicianId} className="border-b hover:bg-muted/30 transition-colors">
                          <td className="px-4 py-3 font-medium">{tech.technicianName}</td>
                          <td className="px-4 py-3 text-center tabular-nums">{tech.scheduledServices}</td>
                          <td className="px-4 py-3 text-center tabular-nums font-semibold text-rose-600">{tech.engineOilPending}</td>
                          <td className="px-4 py-3 text-center tabular-nums font-semibold text-violet-600">{tech.transmissionOilPending}</td>
                          <td className="px-4 py-3 text-center tabular-nums font-semibold text-emerald-600">{tech.completedEngineOil}</td>
                          <td className="px-4 py-3 text-center tabular-nums font-semibold text-emerald-600">{tech.completedTransmissionOil}</td>
                          <td className="px-4 py-3 text-center tabular-nums font-bold text-blue-600">{tech.completedServices}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
