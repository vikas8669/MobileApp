import React from 'react';
import { Text, TextStyle, StyleSheet } from 'react-native';

interface FormattedTextProps {
  text?: string;
  style?: TextStyle | TextStyle[];
  boldStyle?: TextStyle;
  italicStyle?: TextStyle;
}

/**
 * Parses inline formatting tags:
 * - **bold** or <b>bold</b> -> Bold Text
 * - *italic* or <i>italic</i> -> Italic Text
 * - __underline__ or <u>underline</u> -> Underline Text
 * - ==highlight== -> Highlighted Background
 */
export const FormattedText: React.FC<FormattedTextProps> = ({
  text,
  style,
  boldStyle,
  italicStyle,
}) => {
  if (!text) return null;

  const regex = /(==.*?==|<mark>.*?<\/mark>|\*\*.*?\*\*|<b>.*?<\/b>|<strong>.*?<\/strong>|(?<!\*)\*(?!\*)[^*]+?(?<!\*)\*(?!\*)|<i>.*?<\/i>|<em>.*?<\/em>|__.*?__|<u>.*?<\/u>)/gi;
  const parts = text.split(regex);

  if (parts.length === 1) {
    return <Text style={style}>{text}</Text>;
  }

  return (
    <Text style={style}>
      {parts.map((part, index) => {
        if (!part) return null;

        // Bold / Strong
        if (
          (part.startsWith('**') && part.endsWith('**') && part.length >= 4) ||
          (part.toLowerCase().startsWith('<b>') && part.toLowerCase().endsWith('</b>')) ||
          (part.toLowerCase().startsWith('<strong>') && part.toLowerCase().endsWith('</strong>'))
        ) {
          let content = part;
          if (part.startsWith('**')) content = part.slice(2, -2);
          else if (part.toLowerCase().startsWith('<b>')) content = part.slice(3, -4);
          else if (part.toLowerCase().startsWith('<strong>')) content = part.slice(8, -9);

          return (
            <Text
              key={index}
              style={[
                styles.bold,
                boldStyle,
              ]}
            >
              {content}
            </Text>
          );
        }

        // Italic
        if (
          (part.startsWith('*') && part.endsWith('*') && part.length >= 2) ||
          (part.toLowerCase().startsWith('<i>') && part.toLowerCase().endsWith('</i>')) ||
          (part.toLowerCase().startsWith('<em>') && part.toLowerCase().endsWith('</em>'))
        ) {
          let content = part;
          if (part.startsWith('*')) content = part.slice(1, -1);
          else if (part.toLowerCase().startsWith('<i>')) content = part.slice(3, -4);
          else if (part.toLowerCase().startsWith('<em>')) content = part.slice(4, -5);

          return (
            <Text
              key={index}
              style={[
                styles.italic,
                italicStyle,
              ]}
            >
              {content}
            </Text>
          );
        }

        // Underline
        if (
          (part.startsWith('__') && part.endsWith('__') && part.length >= 4) ||
          (part.toLowerCase().startsWith('<u>') && part.toLowerCase().endsWith('</u>'))
        ) {
          const content = part.startsWith('__') ? part.slice(2, -2) : part.slice(3, -4);
          return (
            <Text key={index} style={styles.underline}>
              {content}
            </Text>
          );
        }

        // Highlight
        if (
          (part.startsWith('==') && part.endsWith('==') && part.length >= 4) ||
          (part.toLowerCase().startsWith('<mark>') && part.toLowerCase().endsWith('</mark>'))
        ) {
          const content = part.startsWith('==') ? part.slice(2, -2) : part.slice(6, -7);
          return (
            <Text key={index} style={styles.highlight}>
              {content}
            </Text>
          );
        }

        return <Text key={index}>{part}</Text>;
      })}
    </Text>
  );
};

const styles = StyleSheet.create({
  bold: {
    fontWeight: '700',
    color: '#000000',
  },
  italic: {
    fontStyle: 'italic',
  },
  underline: {
    textDecorationLine: 'underline',
  },
  highlight: {
    backgroundColor: '#fef08a',
    color: '#000000',
  },
});
