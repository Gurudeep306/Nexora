import java.util.*;
public class Main {
  public static void main(String[] args) {
    Deque<Integer> st = new ArrayDeque<>();
    st.push(3);
    st.push(7);
    st.push(9);
    int top = st.pop();
    System.out.println(top + " " + st.size());
  }
}
