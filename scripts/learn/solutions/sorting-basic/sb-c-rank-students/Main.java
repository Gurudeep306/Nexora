import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        String[] name = new String[n];
        int[] marks = new int[n];
        Integer[] idx = new Integer[n];
        for (int i = 0; i < n; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            name[i] = st.nextToken();
            marks[i] = Integer.parseInt(st.nextToken());
            idx[i] = i;
        }
        Arrays.sort(idx, (x, y) -> marks[x] != marks[y] ? Integer.compare(marks[y], marks[x]) : name[x].compareTo(name[y]));
        StringBuilder sb = new StringBuilder();
        for (int i : idx) sb.append(name[i]).append(' ').append(marks[i]).append('\n');
        System.out.print(sb);
    }
}
