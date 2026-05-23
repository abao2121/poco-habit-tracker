import { Colors } from "@/constants/colors";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

const colorOptions = [
  Colors.primaryRed,
  Colors.optionOrange,
  Colors.optionYellow,
  Colors.optionGreen,
  Colors.primaryBlue,
  Colors.optionPink,
  Colors.optionPurple,
];

type Props = {
  isVisible: boolean;
  selectedColor: string;
  colorSelected: (color: string) => void;
};

export default function ColorPicker({
  isVisible,
  selectedColor,
  colorSelected,
}: Props) {
  return (
    <View style={styles.colorsContainer}>
      {colorOptions.map((color) => {
        return (
          <Pressable
            key={color}
            style={[styles.colorSquare, { backgroundColor: color }]}
            onPress={() => {
              colorSelected(color);
            }}
          ></Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  colorsContainer: {
    flexDirection: "row",
    gap: 12,
  },
  colorSquare: {
    borderRadius: 5,
    width: 30,
    height: 30,
  },
});
