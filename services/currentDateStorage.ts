import AsyncStorage from "@react-native-async-storage/async-storage";

const DATE_KEY = "currentDate";

export async function saveCurrentDate(date: Date){
    await AsyncStorage.setItem(DATE_KEY, date.toISOString().slice(0, 10));
}

export async function getPreviousAccessDate(): Promise<String>{
    const value = await AsyncStorage.getItem(DATE_KEY);
    if(!value){
        return new Date().toISOString().slice(0, 10);
    }
    return value;
}

