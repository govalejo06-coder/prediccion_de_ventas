import React from 'react';
import Card from './Card';
import { DataSet, AnalysisInfo, DescriptiveStats } from '../types';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface AnalysisDisplayProps {
    data: DataSet;
    analysisInfo: AnalysisInfo;
    fileName: string;
}

const getCorrelationColor = (value: number): string => {
    if (value > 0.7) return 'bg-green-700 text-green-100';
    if (value > 0.4) return 'bg-green-800 text-green-200';
    if (value < -0.7) return 'bg-red-700 text-red-100';
    if (value < -0.4) return 'bg-red-800 text-red-200';
    if (value === 1) return 'bg-gray-600 text-gray-200';
    return 'bg-gray-700/50 text-gray-300';
};

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ data, analysisInfo, fileName }) => {
    const { rowCount, headers, descriptiveStats, correlationMatrix, numericHeaders } = analysisInfo;

    return (
        <Card title="Análisis Exploratorio del Dataset" step={2}>
            <div className="space-y-6">
                <div className="bg-gray-900/50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold text-teal-400">Resumen del Dataset</h3>
                    <p className="text-gray-400">Archivo: <span className="font-mono text-cyan-300">{fileName}</span></p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2 text-center">
                        <div className="bg-gray-700/50 p-3 rounded">
                            <div className="text-2xl font-bold">{rowCount}</div>
                            <div className="text-sm text-gray-400">Registros</div>
                        </div>
                        <div className="bg-gray-700/50 p-3 rounded">
                            <div className="text-2xl font-bold">{headers.length}</div>
                            <div className="text-sm text-gray-400">Columnas</div>
                        </div>
                    </div>
                </div>

                <div className="bg-gray-900/50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold text-teal-400 mb-2">Estadísticas Descriptivas</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-700 text-gray-300 uppercase">
                                <tr>
                                    <th className="px-4 py-2">Variable</th>
                                    <th className="px-4 py-2 text-right">Media</th>
                                    <th className="px-4 py-2 text-right">Mediana</th>
                                    <th className="px-4 py-2 text-right">Desv. Est.</th>
                                    <th className="px-4 py-2 text-right">Mínimo</th>
                                    <th className="px-4 py-2 text-right">Máximo</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-700">
                                {/* FIX: Cast stats to DescriptiveStats to access its properties. The type inference from Object.entries was 'unknown'. */}
                                {Object.entries(descriptiveStats).map(([header, stats]) => (
                                    <tr key={header} className="hover:bg-gray-700/50">
                                        <td className="px-4 py-2 font-medium">{header}</td>
                                        <td className="px-4 py-2 text-right font-mono">{(stats as DescriptiveStats).mean}</td>
                                        <td className="px-4 py-2 text-right font-mono">{(stats as DescriptiveStats).median}</td>
                                        <td className="px-4 py-2 text-right font-mono">{(stats as DescriptiveStats).stdDev}</td>
                                        <td className="px-4 py-2 text-right font-mono">{(stats as DescriptiveStats).min}</td>
                                        <td className="px-4 py-2 text-right font-mono">{(stats as DescriptiveStats).max}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
                
                <div className="bg-gray-900/50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold text-teal-400 mb-2">Matriz de Correlación</h3>
                     <div className="overflow-x-auto">
                        <table className="w-full text-xs text-center border-collapse">
                            <thead>
                                <tr>
                                    <th className="sticky left-0 bg-gray-800 p-2"></th>
                                    {numericHeaders.map(h => <th key={h} className="p-1 rotate-[-45deg] h-20 w-10 text-gray-300 font-normal">{h}</th>)}
                                </tr>
                            </thead>
                            <tbody>
                                {numericHeaders.map(h1 => (
                                    <tr key={h1}>
                                        <th className="sticky left-0 bg-gray-800 p-2 text-gray-300 font-normal text-right">{h1}</th>
                                        {numericHeaders.map(h2 => (
                                            <td key={h2} className={`p-2 font-mono ${getCorrelationColor(correlationMatrix[h1][h2])}`}>
                                                {correlationMatrix[h1][h2].toFixed(2)}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </Card>
    );
};

export default AnalysisDisplay;
