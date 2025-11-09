import React, { useState, useEffect } from 'react';
import Card from './Card';
import Button from './Button';
import { ModelResults } from '../types';
import { TrainIcon, PredictIcon } from './Icons';

interface ModelBuilderProps {
    numericHeaders: string[];
    dependentVar: string;
    setDependentVar: (v: string) => void;
    independentVars: string[];
    setIndependentVars: (v: string[]) => void;
    onTrain: () => void;
    modelResults: ModelResults | null;
    onPredict: (inputs: Record<string, number>) => void;
    prediction: number | null;
}

const ModelBuilder: React.FC<ModelBuilderProps> = ({
    numericHeaders,
    dependentVar,
    setDependentVar,
    independentVars,
    setIndependentVars,
    onTrain,
    modelResults,
    onPredict,
    prediction,
}) => {
    const [predictionInputs, setPredictionInputs] = useState<Record<string, number>>({});

    useEffect(() => {
        // Reset inputs when independent variables change
        const newInputs: Record<string, number> = {};
        independentVars.forEach(v => {
            newInputs[v] = 0;
        });
        setPredictionInputs(newInputs);
    }, [independentVars]);

    const handleIndependentVarChange = (header: string) => {
        setIndependentVars(
            independentVars.includes(header)
                ? independentVars.filter(v => v !== header)
                : [...independentVars, header]
        );
    };

    const handlePredictionInputChange = (header: string, value: string) => {
        setPredictionInputs({ ...predictionInputs, [header]: parseFloat(value) || 0 });
    };

    const availableIndependentVars = numericHeaders.filter(h => h !== dependentVar);

    const formatCoefficient = (value: number) => {
        return value.toFixed(4);
    }
    
    const formatMetric = (value: number) => {
        return (value * 100).toFixed(2) + '%';
    }

    return (
        <Card title="Construir Modelo y Predecir" step={3}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Selección de Variables y Entrenamiento */}
                <div className="space-y-6">
                    <div>
                        <h3 className="text-lg font-semibold text-teal-400 mb-2">1. Selección de Variables</h3>
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="dependent-var" className="block text-sm font-medium text-gray-300 mb-1">Variable Dependiente (Y)</label>
                                <select
                                    id="dependent-var"
                                    value={dependentVar}
                                    onChange={(e) => setDependentVar(e.target.value)}
                                    className="w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 text-white"
                                >
                                    <option value="">Selecciona una variable</option>
                                    {numericHeaders.map(h => <option key={h} value={h}>{h}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Variables Independientes (X)</label>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 bg-gray-900/50 rounded-lg max-h-48 overflow-y-auto">
                                    {availableIndependentVars.map(h => (
                                        <div key={h} className="flex items-center">
                                            <input
                                                id={`iv-${h}`}
                                                type="checkbox"
                                                checked={independentVars.includes(h)}
                                                onChange={() => handleIndependentVarChange(h)}
                                                className="h-4 w-4 rounded border-gray-500 text-teal-600 focus:ring-teal-500 bg-gray-700"
                                            />
                                            <label htmlFor={`iv-${h}`} className="ml-2 block text-sm text-gray-300 truncate">{h}</label>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                    <Button onClick={onTrain} disabled={!dependentVar || independentVars.length === 0} icon={<TrainIcon />}>
                        Entrenar Modelo
                    </Button>
                </div>

                {/* Resultados y Predicción */}
                <div className="space-y-6">
                    {modelResults && (
                        <>
                            <div>
                                <h3 className="text-lg font-semibold text-teal-400 mb-2">2. Resultados del Modelo</h3>
                                <div className="bg-gray-900/50 p-4 rounded-lg space-y-2">
                                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                        <span className="text-gray-400">Intercepto:</span><span className="font-mono text-cyan-300">{formatCoefficient(modelResults.intercept)}</span>
                                        <span className="text-gray-400">R²:</span><span className="font-mono text-cyan-300">{formatMetric(modelResults.rSquared)}</span>
                                        <span className="text-gray-400">R² Ajustado:</span><span className="font-mono text-cyan-300">{formatMetric(modelResults.adjustedRSquared)}</span>
                                        <span className="text-gray-400">RMSE:</span><span className="font-mono text-cyan-300">{modelResults.rmse.toFixed(4)}</span>
                                    </div>
                                    <h4 className="text-md font-semibold pt-2 text-gray-300">Coeficientes:</h4>
                                    <div className="text-sm space-y-1">
                                    {/* FIX: Cast 'value' to number. The type inference from Object.entries was 'unknown'. */}
                                    {Object.entries(modelResults.coefficients).map(([key, value]) => (
                                        <div key={key} className="grid grid-cols-2 gap-x-4"><span className="text-gray-400 truncate">{key}:</span><span className="font-mono text-cyan-300">{formatCoefficient(value as number)}</span></div>
                                    ))}
                                    </div>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-teal-400 mb-2">3. Realizar Predicción</h3>
                                <div className="space-y-3">
                                    {independentVars.map(v => (
                                        <div key={v}>
                                            <label htmlFor={`pred-${v}`} className="block text-sm font-medium text-gray-300">{v}</label>
                                            <input
                                                type="number"
                                                id={`pred-${v}`}
                                                value={predictionInputs[v] || ''}
                                                onChange={(e) => handlePredictionInputChange(v, e.target.value)}
                                                className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 text-white"
                                            />
                                        </div>
                                    ))}
                                    <Button onClick={() => onPredict(predictionInputs)} icon={<PredictIcon />}>
                                        Predecir Ventas
                                    </Button>
                                    {prediction !== null && (
                                        <div className="mt-4 p-4 bg-teal-900/50 border border-teal-700 rounded-lg text-center">
                                            <p className="text-gray-300">Predicción de <span className="font-bold">{dependentVar}</span>:</p>
                                            <p className="text-3xl font-bold text-teal-300">{prediction.toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </Card>
    );
};

export default ModelBuilder;