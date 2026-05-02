import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInLeft, FadeInRight } from 'react-native-reanimated';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../theme';
import { useAuthStore } from '../../store/authStore';
import { useExpenseStore } from '../../store/expenseStore';
import { useBudgetStore } from '../../store/budgetStore';
import { chatWithAI, Message } from '../../api/claude';
import { QUICK_CHAT_QUESTIONS } from '../../utils/constants';
import { AIChatRouteProp } from '../../navigation/types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const CHAT_HISTORY_KEY = 'ai_chat_history';

export const AIChatScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<AIChatRouteProp>();
  const { colors } = useTheme();
  const { user } = useAuthStore();
  const { expenses } = useExpenseStore();
  const { budget } = useBudgetStore();
  const flatListRef = useRef<FlatList>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '0',
      role: 'assistant',
      content: `Namaste! 🙏 I'm your Hisaab AI assistant. I can analyze your expenses, give saving tips, and answer any finance questions. How can I help you today?`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState(route.params?.initialMessage || '');
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = async (text?: string) => {
    const msgText = text || input.trim();
    if (!msgText) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: msgText,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const history: Message[] = messages
        .filter(m => m.id !== '0')
        .map(m => ({ role: m.role, content: m.content }));

      const reply = await chatWithAI(msgText, history, expenses, budget ? [budget] : []);

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: reply,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch {
      const errMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm having trouble connecting right now. Please check your internet connection and try again.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errMsg]);
    }
    setIsTyping(false);
  };

  useEffect(() => {
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages, isTyping]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="close" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={styles.aiAvatar}>
            <MaterialCommunityIcons name="robot" size={22} color="#fff" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Hisaab AI</Text>
            <Text style={styles.headerSubtitle}>Your finance assistant</Text>
          </View>
        </View>
        <View style={{ width: 24 }} />
      </LinearGradient>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        {/* Quick questions */}
        <View style={styles.quickRow}>
          {QUICK_CHAT_QUESTIONS.slice(0, 3).map(q => (
            <TouchableOpacity
              key={q}
              onPress={() => handleSend(q)}
              style={[styles.quickChip, { backgroundColor: colors.primaryLight, borderColor: colors.primary }]}
            >
              <Text style={{ fontSize: 11, color: colors.primary, fontWeight: '600' }}>{q}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={m => m.id}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => {
            const isUser = item.role === 'user';
            return (
              <Animated.View
                entering={isUser ? FadeInRight.springify() : FadeInLeft.springify()}
                style={[styles.bubble, isUser ? styles.userBubble : styles.aiBubble, {
                  backgroundColor: isUser ? colors.primary : colors.surface,
                  borderColor: isUser ? 'transparent' : colors.border,
                }]}
              >
                {!isUser && (
                  <View style={styles.aiBubbleHeader}>
                    <MaterialCommunityIcons name="robot" size={14} color={colors.primary} />
                    <Text style={{ fontSize: 11, color: colors.primary, fontWeight: '700' }}>Hisaab AI</Text>
                  </View>
                )}
                <Text style={[styles.bubbleText, { color: isUser ? '#fff' : colors.textPrimary }]}>
                  {item.content}
                </Text>
              </Animated.View>
            );
          }}
          ListFooterComponent={
            isTyping ? (
              <View style={[styles.bubble, styles.aiBubble, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
            ) : null
          }
        />

        {/* Input */}
        <View style={[styles.inputRow, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Ask me anything about your finances..."
            placeholderTextColor={colors.textMuted}
            style={[styles.textInput, { backgroundColor: colors.background, borderColor: colors.border, color: colors.textPrimary }]}
            multiline
            returnKeyType="send"
            onSubmitEditing={() => handleSend()}
          />
          <TouchableOpacity
            onPress={() => handleSend()}
            disabled={!input.trim() || isTyping}
            style={[styles.sendBtn, { backgroundColor: input.trim() ? colors.primary : colors.border }]}
          >
            <MaterialCommunityIcons name="send" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 56, paddingBottom: 16, paddingHorizontal: 20 },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  aiAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '700', color: '#fff' },
  headerSubtitle: { fontSize: 11, color: 'rgba(255,255,255,0.75)' },
  quickRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 10, flexWrap: 'wrap' },
  quickChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  bubble: { maxWidth: '85%', padding: 12, borderRadius: 16, borderWidth: 1 },
  userBubble: { alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  aiBubble: { alignSelf: 'flex-start', borderBottomLeftRadius: 4 },
  aiBubbleHeader: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 6 },
  bubbleText: { fontSize: 14, lineHeight: 22 },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, padding: 12, borderTopWidth: 1 },
  textInput: { flex: 1, borderRadius: 22, borderWidth: 1.5, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, maxHeight: 120 },
  sendBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
