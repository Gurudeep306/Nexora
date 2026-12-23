import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
        PriorityQueue<Long> h = new PriorityQueue<>();           // the k largest so far
        StringBuilder sb = new StringBuilder();
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) {
            h.add(Long.parseLong(st.nextToken()));
            if (h.size() > k) h.poll();                          // drop the smallest
            sb.append(h.size() == k ? h.peek() : -1).append('\n');
        }
        System.out.print(sb);
    }
}
