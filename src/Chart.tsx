import React, { useState, useEffect } from "react";
import ApexCharts from "react-apexcharts";
import { HistoryData } from "./App";

const MyChartComponent: React.FC<{ jsonData: HistoryData }> = ({
  jsonData,
}) => {
  const [options, setOptions] = useState({});
  const [series, setSeries] = useState<{ name: string; data: number[] }[]>([]);

  useEffect(() => {
    const labels: string[] = [];
    const correctAnswers: number[] = [];
    const incorrectAnswers: number[] = [];

    // Parse JSON data
    for (const date in jsonData) {
      let correctCount = 0;
      let incorrectCount = 0;

      for (const key in jsonData[date]) {
        const question = jsonData[date][key];
        if (question.correct) {
          correctCount++;
        } else {
          incorrectCount++;
        }
      }

      labels.push(new Date(date).toLocaleDateString());
      correctAnswers.push(correctCount);
      incorrectAnswers.push(incorrectCount);
    }

    setOptions({
      chart: {
        type: "bar",
      },
      xaxis: {
        categories: labels,
      },
      plotOptions: {
        bar: {
          horizontal: false,
        },
      },
      legend: {
        position: "top",
      },
      title: {
        text: "Quiz Performance",
      },
    });

    setSeries([
      {
        name: "Correct Answers",
        data: correctAnswers,
      },
      {
        name: "Incorrect Answers",
        data: incorrectAnswers,
      },
    ]);
  }, [jsonData]);

  return (
    <div style={{ marginTop: "20px" }}>
      <ApexCharts options={options} series={series} type="bar" height={350} />
    </div>
  );
};

export default MyChartComponent;
