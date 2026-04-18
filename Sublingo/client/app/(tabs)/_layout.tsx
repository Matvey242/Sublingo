import React from 'react'
import { Tabs } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

export default function Layout() {
  return (
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#0F172A',
            borderTopColor: '#293850',
            borderTopWidth: 1,
          },
          tabBarActiveTintColor: '#F59E0B',
          tabBarInactiveTintColor: '#9CA3AF',
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600'
          }
        }}
      >
        <Tabs.Screen
          name='main'
          options={{
            title: 'Генерация',
            tabBarIcon: ({ size, color }) => (
              <Ionicons name='bulb-outline' size={size} color={color} />
            )
          }}
        />
        <Tabs.Screen
          name='deck'
          options={{
            title: 'Колода',
            tabBarIcon: ({ size, color }) => (
              <Ionicons name='layers-outline' size={size} color={color} />
            )
          }}
        />
        <Tabs.Screen
          name='profile'
          options={{
            title: 'Профиль',
            tabBarIcon: ({ size, color }) => (
              <Ionicons name='person-outline' size={size} color={color} />
            )
          }}
        />
      </Tabs>
  )
}