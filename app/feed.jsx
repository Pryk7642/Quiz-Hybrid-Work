import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert, Button, FlatList,
  Modal,
  SafeAreaView,
  StyleSheet, Text, TextInput,
  TouchableOpacity, View
} from "react-native";
import { apiFetch } from "../utils/api";

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [newText, setNewText] = useState("");
  const router = useRouter();

  const currentUser = { email: "คุณ" };

  const [commentModalVisible, setCommentModalVisible] = useState(false);
  const [currentPostId, setCurrentPostId] = useState(null);
  const [commentText, setCommentText] = useState("");

  const openCommentModal = (postId) => {
    setCurrentPostId(postId);
    setCommentText("");
    setCommentModalVisible(true);
  };

  const submitComment = () => {
    if (commentText.trim()) addComment(currentPostId, commentText);
    setCommentModalVisible(false);
  };

  const loadPosts = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      const data = await apiFetch("/posts", { headers: { Authorization: `Bearer ${token}` } });
      setPosts(data.posts || []);
    } catch (e) {
      console.log("API fetch error, using empty mock data:", e.message);
      setPosts([]);
    }
  };

  useEffect(() => { loadPosts(); }, []);

  const createPost = () => {
    if (!newText.trim()) return;
    const newPost = {
      id: Date.now(),
      text: newText,
      author: { email: currentUser.email },
      likes: 0,
      liked: false,
      comments: []
    };
    setPosts([newPost, ...posts]);
    setNewText("");
  };

  const deletePost = (postId) => {
    Alert.alert("ยืนยันการลบ", "คุณแน่ใจหรือไม่ว่าต้องการลบโพสต์นี้?",
      [
        { text: "ยกเลิก", style: "cancel" },
        { text: "ลบ", onPress: () => setPosts(posts.filter(p => p.id !== postId)), style: "destructive" }
      ]
    );
  };

  const toggleLike = (postId) => {
    setPosts(posts.map(p => p.id === postId ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 } : p));
  };

  const addComment = (postId, commentText) => {
    if (!commentText.trim()) return;
    const newComment = { id: Date.now(), text: commentText, author: { email: currentUser.email } };
    setPosts(posts.map(p => p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p));
  };

  const deleteComment = (postId, commentId) => {
    Alert.alert("ยืนยันการลบ", "คุณต้องการลบคอมเมนต์นี้ใช่หรือไม่?",
      [
        { text: "ยกเลิก", style: "cancel" },
        { text: "ลบ", onPress: () => {
          setPosts(posts.map(p => {
            if (p.id === postId) {
              return { ...p, comments: p.comments.filter(c => c.id !== commentId) };
            }
            return p;
          }));
        }, style: "destructive" }
      ]
    );
  };

  const renderPostItem = ({ item }) => {
    const isCurrentUser = item.author.email === currentUser.email;
    const authorName = isCurrentUser ? "คุณ" : item.author.firstname && item.author.lastname
      ? `${item.author.firstname} ${item.author.lastname}` : item.author.email;

    return (
      <View style={styles.postContainer}>
        <View style={styles.postHeader}>
          <Text style={styles.authorText}>{authorName}</Text>
          {isCurrentUser && (
            <TouchableOpacity onPress={() => deletePost(item.id)}>
              <Text style={styles.deleteText}>🗑️</Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.postText}>{item.text}</Text>

        <View style={styles.actionsContainer}>
          <TouchableOpacity onPress={() => toggleLike(item.id)} style={styles.actionButton}>
            <Text>{item.liked ? "❤️" : "🤍"} {item.likes}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => openCommentModal(item.id)}>
            <Text>💬 {item.comments.length}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.commentsSection}>
          {item.comments.map(c => {
            const commentAuthor = c.author.email === currentUser.email
              ? "คุณ"
              : c.author.firstname && c.author.lastname
                ? `${c.author.firstname} ${c.author.lastname}` : c.author.email;
            return (
              <View key={c.id} style={styles.commentContainer}>
                <Text style={styles.commentText}>
                  <Text style={styles.commentAuthor}>{commentAuthor}:</Text> {c.text}
                </Text>
                {c.author.email === currentUser.email && (
                  <TouchableOpacity onPress={() => deleteComment(item.id, c.id)}>
                    <Text style={styles.deleteText}>🗑️</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <TextInput
        placeholder="โพสต์สถานะ..."
        value={newText}
        onChangeText={setNewText}
        style={styles.input}
      />
      <Button title="โพสต์" onPress={createPost} />

      <View style={styles.classButtonContainer}>
        <Button title="ดูสมาชิกตามชั้นปี" onPress={() => router.push("/class")} />
      </View>

      <FlatList
        data={posts}
        keyExtractor={item => item.id.toString()}
        renderItem={renderPostItem}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', marginTop: 50 }}>
            <Text style={{ color: '#888' }}>ยังไม่มีโพสต์ในขณะนี้</Text>
            <Text style={{ color: '#888' }}>ลองสร้างโพสต์แรกของคุณดูสิ!</Text>
          </View>
        }
      />

      <Modal visible={commentModalVisible} transparent animationType="slide">
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#00000088' }}>
          <View style={{ width: '80%', backgroundColor: '#fff', padding: 20, borderRadius: 10 }}>
            <TextInput
              placeholder="พิมพ์ความคิดเห็น..."
              value={commentText}
              onChangeText={setCommentText}
              style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 8, marginBottom: 10 }}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
              <TouchableOpacity onPress={() => setCommentModalVisible(false)} style={{ marginRight: 10 }}>
                <Text>ยกเลิก</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={submitComment}>
                <Text>ส่ง</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f0f2f5' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, marginBottom: 10, borderRadius: 6, backgroundColor: '#fff' },
  classButtonContainer: { marginVertical: 10 },
  postContainer: { borderWidth: 1, borderColor: '#ddd', padding: 12, marginVertical: 8, borderRadius: 8, backgroundColor: '#fff' },
  postHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  authorText: { fontWeight: "600", fontSize: 16 },
  postText: { fontSize: 16, marginBottom: 10, lineHeight: 22 },
  deleteText: { color: '#E02424', fontSize: 13, marginLeft: 8 },
  actionsContainer: { flexDirection: "row", marginTop: 12, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 10 },
  actionButton: { marginRight: 20 },
  commentsSection: { marginTop: 10, paddingLeft: 10, borderTopWidth: 1, borderTopColor: '#f0f0f0', paddingTop: 5 },
  commentContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 3 },
  commentText: { flex: 1, color: '#444' },
  commentAuthor: { fontWeight: 'bold' },
});
