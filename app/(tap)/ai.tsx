import { Link } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';

const Ai = () => {
    return (
        <View className='flex-1 flex gap-5 text-2xl'>
            <Text className='text-2xl '>This is ai features</Text>
            <Link href={"/(tap)/passport"}>Go to Passport</Link>
        </View>
    );
}



export default Ai;
