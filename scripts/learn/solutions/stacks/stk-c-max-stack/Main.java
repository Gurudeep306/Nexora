import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        long[] val = new long[q];
        boolean[] dead = new boolean[q];
        int[] st = new int[q];
        int top = 0, id = 0, size = 0;
        PriorityQueue<Integer> heap = new PriorityQueue<>((x, y) ->
            val[x] != val[y] ? Long.compare(val[y], val[x]) : Integer.compare(y, x));
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            StringTokenizer tk = new StringTokenizer(br.readLine());
            String op = tk.nextToken();
            if (op.equals("push")) {
                val[id] = Long.parseLong(tk.nextToken());
                st[top++] = id;
                heap.add(id);
                id++; size++;
                continue;
            }
            if (size == 0) { sb.append("EMPTY\n"); continue; }
            while (dead[st[top - 1]]) top--;
            while (dead[heap.peek()]) heap.poll();
            if (op.equals("top")) sb.append(val[st[top - 1]]).append('\n');
            else if (op.equals("peekMax")) sb.append(val[heap.peek()]).append('\n');
            else if (op.equals("pop")) { int k = st[--top]; dead[k] = true; size--; sb.append(val[k]).append('\n'); }
            else { int k = heap.poll(); dead[k] = true; size--; sb.append(val[k]).append('\n'); }
        }
        System.out.print(sb);
    }
}
