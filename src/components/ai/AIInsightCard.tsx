import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AIInsight } from '../../types/budget';
import { useTheme } from '../../theme';
import { CATEGORY_CONFIG } from '../../utils/categories';

const INSIGHT_ICONS: Record<AIInsight['type'], string> = {
  saving: 'piggy-bank',
  warning: 'alert-circle',
  pattern: 'chart-line-variant',
  comparison: 'compare',
  achievement: 'trophy',
};

const INSIGHT_GRADIENTS: Record<AIInsight['type'], [string, string]> = {
  saving: ['#10B981', '#059669'],
  warning: ['#F59E0B', '#D97706'],
  pattern: ['#6C63FF', '#4F46E5'],
  comparison: ['#3B82F6', '#2563EB'],
  achievement: ['#F43F5E', '#E11D48'],
};

interface AIInsightCardProps {
  insight: AIInsight;
  compact?: boolean;
  onAskAI?: () => void;
}

export const AIInsightCard: React.FC<AIInsightCardProps> = ({ insight, compact = false, onAskAI }) => {
  const { colors, borderRadius, shadows } = useTheme();
  const gradient = INSIGHT_GRADIENTS[insight.type];
  const icon = INSIGHT_ICONS[insight.type];

  return (
    <LinearGradient
      colors={[...gradient, gradient[1]]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        borderRadius: borderRadius['2xl'],
        padding: compact ? 14 : 18,
        ...shadows.lg,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <View style={{
          width: compact ? 36 : 44,
          height: compact ? 36 : 44,
          borderRadius: compact ? 18 : 22,
          backgroundColor: 'rgba(255,255,255,0.2)',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <MaterialCommunityIcons
            name={icon as keyof typeof MaterialCommunityIcons.glyphMap}
            size={compact ? 18 : 22}
            color="#fff"
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: compact ? 13 : 15, fontWeight: '700', color: '#fff', marginBottom: 4 }}>
            {insight.title}
          </Text>
          <Text style={{ fontSize: compact ? 12 : 13, color: 'rgba(255,255,255,0.9)', lineHeight: 20 }}>
            {insight.description}
          </Text>
          {!compact && (
            <View style={{
              marginTop: 12,
              backgroundColor: 'rgba(255,255,255,0.15)',
              borderRadius: 10,
              padding: 10,
            }}>
              <Text style={{ fontSize: 12, color: '#fff', fontWeight: '500' }}>
                💡 {insight.actionableTip}
              </Text>
            </View>
          )}
        </View>
      </View>
      {onAskAI && (
        <TouchableOpacity
          onPress={onAskAI}
          style={{
            marginTop: 14,
            backgroundColor: 'rgba(255,255,255,0.2)',
            borderRadius: 10,
            paddingVertical: 9,
            paddingHorizontal: 14,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            alignSelf: 'flex-start',
          }}
        >
          <MaterialCommunityIcons name="robot" size={16} color="#fff" />
          <Text style={{ fontSize: 13, fontWeight: '600', color: '#fff' }}>Ask AI</Text>
        </TouchableOpacity>
      )}
    </LinearGradient>
  );
};
