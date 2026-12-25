import 'react-native-url-polyfill/auto';
import React, { useState } from 'react';
import { SafeAreaView, View, Text, ScrollView, Pressable, StyleSheet, StatusBar } from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';

const C = { bg:'#090817', panel:'#15132B', panel2:'#211B3D', purple:'#A78BFA', cyan:'#43D9E8', pink:'#F472D0', white:'#F8F7FF', muted:'#AAA5C5', green:'#55D6A3' };

function Pill({children, color=C.purple}) {
  return <View style={[s.pill,{borderColor:color}]}><Text style={{color,fontSize:11,fontWeight:'700'}}>{children}</Text></View>;
}
function Tile({title,subtitle,tag,accent=C.purple}) {
  return <View style={s.tile}><View style={[s.art,{backgroundColor:accent+'22',borderColor:accent+'88'}]}><Text style={{fontSize:25,color:accent}}>♫</Text></View><Text style={s.tileTitle}>{title}</Text><Text style={s.muted}>{subtitle}</Text>{tag ? <Pill color={accent}>{tag}</Pill>:null}</View>;
}
export default function App() {
  const [tab,setTab]=useState('Discover');
  const tabs=['Discover','Search','Community','Studio','Profile'];
  return <SafeAreaView style={s.safe}>
    <ExpoStatusBar style="light"/>
    <StatusBar barStyle="light-content" backgroundColor={C.bg}/>
    <View style={s.header}><View><Text style={s.brand}>SOUNDWAVE<Text style={{color:C.cyan}}>.</Text></Text><Text style={s.kicker}>YOUR MUSIC UNIVERSE</Text></View><View style={s.avatar}><Text style={{color:C.white,fontWeight:'800'}}>SW</Text></View></View>
    <ScrollView contentContainerStyle={s.content}>
      {tab==='Discover' ? <>
        <View style={s.hero}><Pill color={C.cyan}>DISCOVER YOUR NEXT SOUND</Pill><Text style={s.heroTitle}>Feel the{"\n"}rhythm.</Text><Text style={s.muted}>Find new voices. Explore new sounds. Build your music world.</Text><Pressable style={s.cta} onPress={()=>setTab('Search')}><Text style={s.ctaText}>Explore music  →</Text></Pressable></View>
        <View style={s.sectionHead}><Text style={s.section}>Made for your mood</Text><Text style={s.link}>See all</Text></View>
        <View style={s.grid}><Tile title="African Vibes" subtitle="Afrobeats discovery" tag="PLAYLIST" accent={C.pink}/><Tile title="Piano After Dark" subtitle="Amapiano selections" tag="PLAYLIST" accent={C.cyan}/></View>
        <View style={s.sectionHead}><Text style={s.section}>Create something</Text><Text style={s.link}>WAVE STUDIO</Text></View>
        <Pressable style={s.feature} onPress={()=>setTab('Studio')}><Text style={{fontSize:28,color:C.purple}}>♫</Text><View style={{flex:1}}><Text style={s.tileTitle}>Your sound starts here</Text><Text style={s.muted}>Make beats, record vocals and shape your next idea.</Text></View><Text style={{color:C.cyan,fontSize:22}}>›</Text></Pressable>
      </> : tab==='Studio' ? <>
        <Pill color={C.cyan}>WAVE STUDIO · COMING IN STAGES</Pill><Text style={s.heroTitle}>Make it{"\nyours.</Text><Text style={s.muted}>A creative workspace for beats, vocals and original music.</Text>
        <View style={s.tile}><Text style={s.tileTitle}>Beat Library</Text><Text style={s.muted}>Planned launch collection: 100+ original or properly licensed instrumentals.</Text></View>
        <View style={s.tile}><Text style={s.tileTitle}>Multitrack recording</Text><Text style={s.muted}>Record vocal takes over an instrumental, then arrange and mix your song.</Text></View>
        <View style={s.tile}><Text style={s.tileTitle}>Mixing & mastering</Text><Text style={s.muted}>A dedicated audio engine will be added in a later development phase.</Text></View>
      </> : tab==='Search' ? <>
        <Text style={s.heroTitle}>Find your{"\nsound.</Text><View style={s.tile}><Text style={s.muted}>Search artists, songs, genres and playlists will connect to the catalogue backend.</Text></View>
        <View style={s.grid}><Tile title="Afrobeats" subtitle="Genre" accent={C.pink}/><Tile title="Amapiano" subtitle="Genre" accent={C.cyan}/><Tile title="R&B" subtitle="Genre" accent={C.purple}/><Tile title="Gospel" subtitle="Genre" accent={C.green}/></View>
      </> : tab==='Community' ? <>
        <Text style={s.heroTitle}>The wave{"\n"}is yours.</Text><View style={s.tile}><Text style={s.tileTitle}>Artist community</Text><Text style={s.muted}>Follow artists, share releases and join conversations. Community posting and moderation will be connected to Supabase next.</Text></View>
      </> : <>
        <Text style={s.heroTitle}>Your music{"\n"}identity.</Text><View style={s.tile}><Text style={s.tileTitle}>Artist and listener profiles</Text><Text style={s.muted}>Create a profile, showcase original music and build your audience.</Text><Pill color={C.cyan}>PROFILE SYSTEM PLANNED</Pill></View>
      </>}
    </ScrollView>
    <View style={s.nav}>{tabs.map(t=><Pressable key={t} onPress={()=>setTab(t)} style={s.navItem}><Text style={{color:tab===t?C.cyan:C.muted,fontSize:11,fontWeight:tab===t?'800':'500'}}>{t==='Discover'?'⌂':t==='Search'?'⌕':t==='Community'?'◎':t==='Studio'?'♫':'◉'}</Text><Text style={{color:tab===t?C.white:C.muted,fontSize:10}}>{t}</Text></Pressable>)}</View>
  </SafeAreaView>;
}
const s=StyleSheet.create({
safe:{flex:1,backgroundColor:C.bg},header:{paddingHorizontal:20,paddingTop:10,paddingBottom:16,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
brand:{fontSize:24,fontWeight:'900',letterSpacing:2,color:C.white},kicker:{fontSize:9,letterSpacing:2,color:C.muted,marginTop:3},avatar:{width:38,height:38,borderRadius:19,backgroundColor:C.panel2,borderWidth:1,borderColor:C.purple,alignItems:'center',justifyContent:'center'},
content:{paddingHorizontal:18,paddingBottom:28},hero:{padding:22,borderRadius:24,backgroundColor:C.panel,borderWidth:1,borderColor:'#51417A',marginBottom:24,overflow:'hidden'},
heroTitle:{fontSize:39,lineHeight:43,fontWeight:'900',color:C.white,marginTop:14,marginBottom:10,letterSpacing:-1},muted:{color:C.muted,fontSize:12,lineHeight:19},pill:{alignSelf:'flex-start',borderWidth:1,borderRadius:30,paddingHorizontal:10,paddingVertical:5,marginTop:8},
cta:{alignSelf:'flex-start',backgroundColor:C.purple,paddingHorizontal:16,paddingVertical:12,borderRadius:14,marginTop:18},ctaText:{color:'#160F2B',fontWeight:'900'},
sectionHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:12,marginTop:6},section:{fontSize:18,fontWeight:'800',color:C.white},link:{fontSize:11,color:C.cyan,fontWeight:'700'},
grid:{flexDirection:'row',gap:12,marginBottom:22},tile:{flex:1,backgroundColor:C.panel,borderRadius:18,padding:14,borderWidth:1,borderColor:'#30294B',marginBottom:12},
art:{height:105,borderRadius:13,borderWidth:1,alignItems:'center',justifyContent:'center',marginBottom:10},tileTitle:{color:C.white,fontWeight:'800',fontSize:14,marginTop:5,marginBottom:4},
feature:{backgroundColor:C.panel,borderWidth:1,borderColor:'#40345F',borderRadius:18,padding:15,flexDirection:'row',alignItems:'center',gap:12,marginBottom:20},
nav:{height:66,backgroundColor:'#100E20',borderTopWidth:1,borderTopColor:'#29243E',flexDirection:'row',justifyContent:'space-around',alignItems:'center'},navItem:{alignItems:'center',gap:4,minWidth:55}
});
