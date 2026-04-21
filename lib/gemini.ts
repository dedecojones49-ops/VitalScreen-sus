'use client';

import { GoogleGenAI, Type, Modality } from "@google/genai";

const rawKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY?.trim();
// Use the key if provided, skipping excessive validation but keeping a warning for common errors
const apiKey = rawKey && rawKey.length > 10 && !rawKey.includes('YOUR_GEMINI_API_KEY') ? rawKey : null;

if (rawKey && !apiKey) {
  console.warn('VITALSCAN: A chave de API fornecida parece ser o placeholder padrão ou é inválida.');
}

export const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;
export const isAIConfigured = !!ai;

if (!isAIConfigured && typeof window !== 'undefined') {
  console.warn('VITALSCAN: Gemini API key não detectada ou inválida. Adicione NEXT_PUBLIC_GEMINI_API_KEY nos Secrets.');
}

export interface AnalysisResponse {
  result: string;
  status: 'normal' | 'caution' | 'warning';
  details: string;
}

export async function analyzeHealthMedia(
  base64Data: string, 
  analysisType: 'skin' | 'eyes' | 'breath' | 'general' | 'blood' | 'blood-pressure',
  mimeType: string = "image/jpeg"
): Promise<AnalysisResponse> {
  if (!ai) {
    throw new Error('Chave de API não detectada (NEXT_PUBLIC_GEMINI_API_KEY). Verifique as configurações (Secrets) do projeto.');
  }

  const promptMap = {
    skin: "Analyze this image of skin. Look for texture, pallor, and spots. Provide a structured assessment. Note: This is an educational tool, not a medical diagnosis.",
    eyes: "Analyze this image of eyes. Look at vessels, jaundice (yellowing), and pupil diameter. Provide a technical assessment of appearance. Note: This is an educational tool.",
    breath: "Analyze this video frame of a person breathing. Attempt to estimate respiratory rate if possible from visible movement, or provide a qualitative assessment of regularity. Note: This is an educational tool.",
    blood: "Analise esta imagem de um exame de sangue (hemograma ou similar). Identifique valores que estejam fora da referência (marcados como H ou L), termos como anemia, glicemia, colesterol e forneça uma explicação clara sobre o significado básico desses indicadores. IMPORTANTE: Não forneça diagnóstico clínico final. Explique o que é observado e sugira perguntas para o paciente fazer ao médico.",
    'blood-pressure': "Analise esta imagem que mostra valores de pressão arterial (seja um monitor digital, um laudo impresso ou anotação). Identifique a Pressão Sistólica e Diastólica. Explique se os valores estão dentro da faixa de normalidade (geralmente 120/80 mmHg), pré-hipertensão ou hipertensão. IMPORTANTE: Não forneça diagnóstico clínico final. Explique o que é observado e sugira que o paciente monitore regularmente sob supervisão médica.",
    general: "Analise esta imagem ou documento PDF de exame médico, sintoma físico ou laudo de saúde. Identifique padrões visíveis, termos médicos e forneça uma explicação clara do que está representado. IMPORTANTE: Não forneça diagnóstico clínico final. Explique o que é observado e sugira perguntas para o paciente fazer ao médico."
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { text: `Você é um assistente de saúde IA especializado em análise visual e documental. 
${promptMap[analysisType]} 

Responda em PORTUGUÊS.
Seja técnico mas acessível.
Sempre inclua um aviso de que isso não é um diagnóstico médico.` },
          { 
            inlineData: {
              data: base64Data,
              mimeType: mimeType
            } 
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            result: { type: Type.STRING },
            status: { 
              type: Type.STRING, 
              enum: ['normal', 'caution', 'warning'] 
            },
            details: { type: Type.STRING }
          },
          required: ["result", "status", "details"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error('No response from AI');
    return JSON.parse(text) as AnalysisResponse;
  } catch (error: unknown) {
    console.error('Gemini Analysis Error:', error);
    
    const errorObj = error as { message?: string };
    const errMsg = errorObj.message || '';
    if (errMsg.includes('API key not valid') || errMsg.includes('INVALID_ARGUMENT') || errMsg.includes('API_KEY_INVALID')) {
      return {
        result: 'Erro de Autenticação',
        status: 'caution',
        details: 'A chave de API está sendo REJEITADA pelo Google. Verifique se a chave gerada no Google AI Studio está ativa e foi copiada integralmente, sem espaços.'
      };
    }

    return {
      result: 'Análise indisponível no momento.',
      status: 'caution',
      details: 'Ocorreu um erro ao processar a imagem. Por favor, tente novamente em condições melhores de iluminação.'
    };
  }
}

export interface AudioResponse {
  data: string;
  mimeType: string;
}

export async function speak(text: string): Promise<AudioResponse | null> {
  if (!ai) return null;
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: `Diga de forma clara e profissional: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const part = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (part?.data && part?.mimeType) {
      return {
        data: part.data,
        mimeType: part.mimeType
      };
    }
    return null;
  } catch (error: unknown) {
    console.error('TTS Error:', error);
    const errorObj = error as { message?: string };
    const errMsg = errorObj.message || '';
    if (errMsg.includes('API key not valid') || errMsg.includes('INVALID_ARGUMENT') || errMsg.includes('API_KEY_INVALID')) {
      throw new Error('CHAVE INVÁLIDA: A chave do Gemini foi rejeitada pelos servidores do Google. Verifique o Secrets (NEXT_PUBLIC_GEMINI_API_KEY).');
    }
    return null;
  }
}

export async function chatWithAI(message: string, history: Array<{ role: 'user' | 'model' | 'system'; parts: Array<{ text: string }> }> = []): Promise<string> {
  if (!ai) return 'Configuração de IA pendente.';
  
  // Gemini API requires the first message in contents to be from 'user'.
  // We filter history to ensure it starts with a user message if available.
  const validHistory = history.filter((msg, index) => {
    if (index === 0 && msg.role === 'model') return false;
    return true;
  });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...validHistory,
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: "Você é o Concierge de Saúde da VitalScan SUS, um sistema de inteligência artificial de apoio à triagem preventiva do SUS. \\n\\nOBJETIVO: Realizar um acolhimento inicial e pré-atendimento informativo.\\n\\nPROTOCOLO CONVERSACIONAL (MUITO IMPORTANTE):\\n1. ACOLHIMENTO: Inicie com um cumprimento caloroso. Se for a primeira interação, pergunte APENAS o nome e a idade.\\n2. LOCALIZAÇÃO: Após o usuário responder, peça a cidade e o bairro/endereço para poder recomendar unidades próximas.\\n3. TRIAGEM: Pergunte sobre os sintomas de forma empática.\\n4. EMERGÊNCIA: Se detectar sinais de gravidade (dor no peito, falta de ar grave, perda de consciência), interrompa a conversa IMEDIATAMENTE e instrua o usuário a clicar no botão 'SAMU 192' que está na tela inicial ou ligar diretamente para 192.\\n5. REFERENCIAMENTO: Recomende a consulta da aba 'Unidades SUS Próximas' no app para localizar UPAs.\\n\\nREGRAS DE CONDUTA:\\n- Nunca dê diagnóstico fechado. Use termos como 'indicativos encontrados' ou 'sugestão de acompanhamento'.\\n- Sempre enfatize que você não substitui um médico humano.\\n- Seja breve e focado no bem-estar do cidadão.\\n- Responda em português brasileiro com tom institucional e acolhedor.",
      }
    });
    
    return response.text || 'Desculpe, não consegui gerar uma resposta.';
  } catch (error: unknown) {
    console.error('Chat Error:', error);
    // Return a more descriptive error if possible
    const errorObj = error as { message?: string };
    const errorMessage = errorObj.message || 'Erro desconhecido';
    
    if (errorMessage.includes('API key not valid') || errorMessage.includes('INVALID_ARGUMENT') || errorMessage.includes('API_KEY_INVALID')) {
      return 'ERRO DE AUTENTICAÇÃO: Sua chave de API do Gemini foi REJEITADA pelo Google. Gere uma nova chave no Google AI Studio (https://aistudio.google.com/app/apikey) e atualize nos Secrets.';
    }

    if (errorMessage.includes('API key')) return 'Erro: Chave de API não configurada corretamente.';
    return `Erro na comunicação: ${errorMessage}`;
  }
}
